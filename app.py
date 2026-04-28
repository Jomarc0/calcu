from flask import Flask, render_template, request, jsonify
import os

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/calculate', methods=['POST'])
def calculate():
    try:
        data       = request.get_json()
        porosity   = float(data['porosity'])
        area       = float(data['area'])
        thickness  = float(data['thickness'])
        saturation = float(data['saturation'])

        if not (0 < porosity <= 1):
            return jsonify({'error': 'Porosity must be between 0 and 1'}), 400
        if not (0 < saturation <= 1):
            return jsonify({'error': 'Oil saturation must be between 0 and 1'}), 400

        oil = porosity * area * thickness * saturation

        if oil < 1000:
            classification = "⚠️ Low Potential — small or tight reservoir. May require enhanced recovery."
            level = "low"
        elif oil < 5000:
            classification = "📊 Moderate Potential — commercially viable with standard techniques."
            level = "moderate"
        elif oil < 20000:
            classification = "✅ High Potential — large reservoir. Strong development candidate."
            level = "high"
        else:
            classification = "🏆 Giant Field — world-class reservoir. Multi-billion barrel potential."
            level = "giant"

        pore_vol = round(porosity * area * thickness, 2)

        return jsonify({
            'oil_estimate':    round(oil, 2),
            'classification':  classification,
            'level':           level,
            'pore_volume':     pore_vol,
            'formula':         f"OOIP = {porosity} × {area} × {thickness} × {saturation}"
        })

    except (ValueError, KeyError, TypeError):
        return jsonify({'error': 'Please fill all fields with valid numbers'}), 400


app.run(
    host="0.0.0.0",
    port=int(os.environ.get("PORT", 5000))
)
