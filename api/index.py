import os
import sys
from flask import Flask

# Add the parent directory to the Python path
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from server_vercel import app

# Vercel serverless function handler
def handler(environ, start_response):
    return app(environ, start_response)
