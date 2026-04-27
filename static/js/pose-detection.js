// Real-time Pose Detection using MediaPipe
class PoseDetector {
    constructor() {
        this.pose = null;
        this.video = null;
        this.canvas = null;
        this.ctx = null;
        this.isDetecting = false;
        this.repCounter = 0;
        this.lastState = 'up';
        this.formScore = 0;
        this.consistency = 0;
        this.exerciseType = 'squat'; // Can be changed
    }

    async initialize() {
        try {
            // Load MediaPipe Pose
            const { Pose } = await import('@mediapipe/pose');
            const { Camera } = await import('@mediapipe/camera_utils');
            
            this.pose = new Pose({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
                }
            });

            this.pose.setOptions({
                modelComplexity: 1,
                smoothLandmarks: true,
                enableSegmentation: false,
                smoothSegmentation: false,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });

            this.pose.onResults(this.onResults.bind(this));
            
            return true;
        } catch (error) {
            console.error('Failed to initialize pose detection:', error);
            return false;
        }
    }

    async startCamera(videoElement, canvasElement) {
        try {
            this.video = videoElement;
            this.canvas = canvasElement;
            this.ctx = canvasElement.getContext('2d');
            
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: 640,
                    height: 480,
                    facingMode: 'user'
                }
            });
            
            this.video.srcObject = stream;
            
            return new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    this.isDetecting = true;
                    this.detectPose();
                    resolve(true);
                };
            });
        } catch (error) {
            console.error('Camera access failed:', error);
            return false;
        }
    }

    detectPose() {
        if (!this.isDetecting) return;
        
        this.pose.send({ image: this.video });
        requestAnimationFrame(() => this.detectPose());
    }

    onResults(results) {
        this.canvas.width = this.video.videoWidth;
        this.canvas.height = this.video.videoHeight;
        
        this.ctx.save();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw video frame
        this.ctx.drawImage(results.image, 0, 0, this.canvas.width, this.canvas.height);
        
        if (results.poseLandmarks) {
            // Draw pose landmarks
            this.drawConnectors(results.poseLandmarks);
            this.drawLandmarks(results.poseLandmarks);
            
            // Analyze exercise form
            this.analyzeExerciseForm(results.poseLandmarks);
        }
        
        this.ctx.restore();
    }

    drawConnectors(landmarks) {
        // Define pose connections
        const connections = [
            [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], // Arms
            [11, 23], [12, 24], [23, 24], // Torso
            [23, 25], [25, 27], [24, 26], [26, 28], // Legs
            [27, 29], [29, 31], [28, 30], [30, 32] // Feet
        ];

        this.ctx.strokeStyle = '#00FF00';
        this.ctx.lineWidth = 3;

        connections.forEach(([start, end]) => {
            const startPoint = landmarks[start];
            const endPoint = landmarks[end];
            
            if (startPoint.visibility > 0.5 && endPoint.visibility > 0.5) {
                this.ctx.beginPath();
                this.ctx.moveTo(startPoint.x * this.canvas.width, startPoint.y * this.canvas.height);
                this.ctx.lineTo(endPoint.x * this.canvas.width, endPoint.y * this.canvas.height);
                this.ctx.stroke();
            }
        });
    }

    drawLandmarks(landmarks) {
        landmarks.forEach((landmark, index) => {
            if (landmark.visibility > 0.5) {
                this.ctx.fillStyle = '#FF0000';
                this.ctx.beginPath();
                this.ctx.arc(
                    landmark.x * this.canvas.width,
                    landmark.y * this.canvas.height,
                    5, 0, 2 * Math.PI
                );
                this.ctx.fill();
            }
        });
    }

    analyzeExerciseForm(landmarks) {
        switch (this.exerciseType) {
            case 'squat':
                this.analyzeSquat(landmarks);
                break;
            case 'pushup':
                this.analyzePushup(landmarks);
                break;
            case 'plank':
                this.analyzePlank(landmarks);
                break;
            default:
                this.analyzeGeneralForm(landmarks);
        }
        
        this.updateMetrics();
    }

    analyzeSquat(landmarks) {
        // Get key landmarks
        const leftHip = landmarks[23];
        const rightHip = landmarks[24];
        const leftKnee = landmarks[25];
        const rightKnee = landmarks[26];
        const leftAnkle = landmarks[27];
        const rightAnkle = landmarks[28];
        
        // Calculate average positions
        const hipY = (leftHip.y + rightHip.y) / 2;
        const kneeY = (leftKnee.y + rightKnee.y) / 2;
        const ankleY = (leftAnkle.y + rightAnkle.y) / 2;
        
        // Calculate knee angle
        const kneeAngle = this.calculateAngle(hipY, kneeY, ankleY);
        
        // Determine squat state
        const currentState = kneeAngle < 90 ? 'down' : 'up';
        
        // Count reps
        if (this.lastState === 'down' && currentState === 'up') {
            this.repCounter++;
        }
        this.lastState = currentState;
        
        // Calculate form score based on depth and alignment
        if (kneeAngle < 90) {
            this.formScore = Math.min(100, 70 + (90 - kneeAngle) / 2);
        } else {
            this.formScore = Math.max(60, 100 - (kneeAngle - 90) / 3);
        }
        
        // Check for proper depth
        const depth = Math.abs(hipY - ankleY);
        const goodDepth = depth > 0.3; // Relative to canvas height
        
        if (!goodDepth) {
            this.formScore = Math.max(50, this.formScore - 20);
        }
    }

    analyzePushup(landmarks) {
        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];
        const leftElbow = landmarks[13];
        const rightElbow = landmarks[14];
        const leftHip = landmarks[23];
        const rightHip = landmarks[24];
        
        // Calculate body alignment
        const shoulderY = (leftShoulder.y + rightShoulder.y) / 2;
        const hipY = (leftHip.y + rightHip.y) / 2;
        
        // Check for straight body line
        const bodyAlignment = Math.abs(shoulderY - hipY);
        
        // Calculate elbow angle
        const leftElbowAngle = this.calculateElbowAngle(leftShoulder, leftElbow, landmarks[15]);
        const rightElbowAngle = this.calculateElbowAngle(rightShoulder, rightElbow, landmarks[16]);
        const avgElbowAngle = (leftElbowAngle + rightElbowAngle) / 2;
        
        // Rep counting
        const currentState = avgElbowAngle < 90 ? 'down' : 'up';
        if (this.lastState === 'down' && currentState === 'up') {
            this.repCounter++;
        }
        this.lastState = currentState;
        
        // Form scoring
        this.formScore = 100;
        
        // Penalize poor body alignment
        if (bodyAlignment > 0.1) {
            this.formScore -= 20;
        }
        
        // Penalize incomplete range of motion
        if (avgElbowAngle > 120) {
            this.formScore -= 15;
        }
    }

    analyzePlank(landmarks) {
        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];
        const leftHip = landmarks[23];
        const rightHip = landmarks[24];
        const leftAnkle = landmarks[27];
        const rightAnkle = landmarks[28];
        
        // Calculate body line angles
        const shoulderY = (leftShoulder.y + rightShoulder.y) / 2;
        const hipY = (leftHip.y + rightHip.y) / 2;
        const ankleY = (leftAnkle.y + rightAnkle.y) / 2;
        
        // Check for straight line
        const shoulderHipDiff = Math.abs(shoulderY - hipY);
        const hipAnkleDiff = Math.abs(hipY - ankleY);
        
        // Form scoring based on body alignment
        this.formScore = 100;
        
        if (shoulderHipDiff > 0.05) {
            this.formScore -= 25; // Sagging hips
        }
        
        if (hipAnkleDiff > 0.05) {
            this.formScore -= 25; // Poor leg position
        }
        
        // For planks, we measure time instead of reps
        if (this.formScore > 80) {
            this.consistency = Math.min(100, this.consistency + 1);
        }
    }

    analyzeGeneralForm(landmarks) {
        // Basic form analysis for any exercise
        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];
        const leftHip = landmarks[23];
        const rightHip = landmarks[24];
        
        // Check posture
        const shoulderAlignment = Math.abs(leftShoulder.y - rightShoulder.y);
        const hipAlignment = Math.abs(leftHip.y - rightHip.y);
        
        this.formScore = 100;
        
        if (shoulderAlignment > 0.05) {
            this.formScore -= 15;
        }
        
        if (hipAlignment > 0.05) {
            this.formScore -= 15;
        }
    }

    calculateAngle(hipY, kneeY, ankleY) {
        // Simplified angle calculation for knee bend
        const angle = Math.abs(hipY - kneeY) / Math.abs(kneeY - ankleY) * 90;
        return Math.min(180, Math.max(0, angle));
    }

    calculateElbowAngle(shoulder, elbow, wrist) {
        // Calculate elbow angle
        const angle = Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x) - 
                     Math.atan2(shoulder.y - elbow.y, shoulder.x - elbow.x);
        return Math.abs(angle * 180 / Math.PI);
    }

    updateMetrics() {
        // Update consistency based on form score stability
        if (this.formScore > 80) {
            this.consistency = Math.min(100, this.consistency + 0.5);
        } else {
            this.consistency = Math.max(0, this.consistency - 0.5);
        }
    }

    getMetrics() {
        return {
            formScore: Math.round(this.formScore),
            reps: this.repCounter,
            consistency: Math.round(this.consistency),
            feedback: this.getFeedback()
        };
    }

    getFeedback() {
        if (this.formScore >= 90) return "Excellent form! Keep it up!";
        if (this.formScore >= 80) return "Good form, minor adjustments needed";
        if (this.formScore >= 70) return "Focus on form - slow down the movement";
        if (this.formScore >= 60) return "Check your form - reduce weight if needed";
        return "Poor form - stop and review technique";
    }

    setExerciseType(type) {
        this.exerciseType = type;
        this.repCounter = 0;
        this.lastState = 'up';
    }

    stop() {
        this.isDetecting = false;
        if (this.video && this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
        }
    }
}

// Export for use in main application
window.PoseDetector = PoseDetector;
