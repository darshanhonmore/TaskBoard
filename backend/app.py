"""
Task Board Backend - Flask API
A clean, structured Python backend for task management
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
import uuid
import os

app = Flask(__name__)
CORS(app)

# In-memory task storage
tasks = []


def get_task_by_id(task_id):
    """Find a task by its ID"""
    for task in tasks:
        if task['id'] == task_id:
            return task
    return None


@app.route('/api/tasks', methods=['GET'])
def list_tasks():
    """List all tasks"""
    return jsonify({
        'success': True,
        'tasks': tasks,
        'total': len(tasks),
        'completed': sum(1 for t in tasks if t['completed'])
    })


@app.route('/api/tasks', methods=['POST'])
def add_task():
    """Add a new task"""
    data = request.get_json()
    
    if not data or not data.get('title'):
        return jsonify({
            'success': False,
            'error': 'Task title is required'
        }), 400
    
    task = {
        'id': str(uuid.uuid4()),
        'title': data['title'].strip(),
        'completed': False,
        'created_at': datetime.now().isoformat()
    }
    
    tasks.append(task)
    
    return jsonify({
        'success': True,
        'task': task
    }), 201


@app.route('/api/tasks/<task_id>', methods=['PUT'])
def update_task(task_id):
    """Mark a task as complete/incomplete"""
    task = get_task_by_id(task_id)
    
    if not task:
        return jsonify({
            'success': False,
            'error': 'Task not found'
        }), 404
    
    data = request.get_json()
    
    if 'completed' in data:
        task['completed'] = data['completed']
    
    if 'title' in data:
        task['title'] = data['title'].strip()
    
    return jsonify({
        'success': True,
        'task': task
    })


@app.route('/api/tasks/<task_id>', methods=['DELETE'])
def delete_task(task_id):
    """Delete a task"""
    global tasks
    
    task = get_task_by_id(task_id)
    
    if not task:
        return jsonify({
            'success': False,
            'error': 'Task not found'
        }), 404
    
    tasks = [t for t in tasks if t['id'] != task_id]
    
    return jsonify({
        'success': True,
        'message': 'Task deleted successfully'
    })


@app.route('/api/tasks/<task_id>/suggestions', methods=['GET'])
def get_suggestions(task_id):
    """Get AI-powered suggestions for a task"""
    task = get_task_by_id(task_id)
    
    if not task:
        return jsonify({
            'success': False,
            'error': 'Task not found'
        }), 404
    
    try:
        from openai import OpenAI
        client = OpenAI()
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful productivity assistant. Given a task, suggest 3 brief, actionable subtasks or next steps to help complete it. Keep each suggestion under 50 characters. Return only the suggestions as a JSON array of strings."
                },
                {
                    "role": "user",
                    "content": f"Task: {task['title']}"
                }
            ],
            max_tokens=150,
            temperature=0.7
        )
        
        import json
        suggestions_text = response.choices[0].message.content.strip()
        # Try to parse as JSON, fallback to splitting by newlines
        try:
            suggestions = json.loads(suggestions_text)
        except:
            suggestions = [s.strip().lstrip('- ').lstrip('1234567890. ') for s in suggestions_text.split('\n') if s.strip()][:3]
        
        return jsonify({
            'success': True,
            'suggestions': suggestions[:3]
        })
        
    except Exception as e:
        # Fallback suggestions if AI is not available
        fallback_suggestions = [
            "Break this into smaller steps",
            "Set a deadline for completion",
            "Identify any blockers first"
        ]
        return jsonify({
            'success': True,
            'suggestions': fallback_suggestions,
            'fallback': True
        })


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat()
    })


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8000, debug=True)
