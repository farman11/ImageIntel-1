#!/usr/bin/env python3
"""
Flask Application Runner
Entry point for the AI Detection Checker web application
"""

import os
from app import app

if __name__ == '__main__':
    # Get port from environment variable or default to 5001 (since 5000 is used by Node)
    port = int(os.environ.get('PORT', 5001))
    
    # Run the Flask application
    app.run(
        host='0.0.0.0',
        port=port,
        debug=True,
        use_reloader=False  # Disable reloader to avoid issues with the fallback system
    )