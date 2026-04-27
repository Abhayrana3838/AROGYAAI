import os
from server import app

if __name__ == "__main__":
    app.run()
else:
    # For Vercel serverless deployment
    application = app
