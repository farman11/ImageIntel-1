#!/usr/bin/env python3
from flask import Flask, render_template
import sys

print("Starting test Flask app", file=sys.stderr)

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/how-it-works')
def how_it_works():
    return render_template('how-it-works.html')

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/faq')
def faq():
    return render_template('faq.html')

if __name__ == '__main__':
    print("Running Flask app on port 5001", file=sys.stderr)
    app.run(host='0.0.0.0', port=5001, debug=False)