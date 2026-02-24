# NeuroGuard

An AI-powered health dashboard that monitors real-time ECG/EMG biometric data to detect muscle fatigue and burnout risk, featuring automated LLM health assessments.

## ✨ Features
- **Real-Time Monitoring**: Visualize live ECG (electrocardiogram) and EMG (electromyography) signals from connected Arduino sensors directly in your browser.
- **Automated Health Reports**: Simply click "Stop & Save" on the dashboard to automatically capture your session data and generate a structured health report using a local AI model.
- **NeuroGuard AI Assistant**: A built-in chatbot that understands your past biometric sessions and generated reports. Ask it questions about your health trends, stress levels, and recommendations!
- **Session History Management**: Automatically save, view, download (as TXT), and delete your historical physiological data.

## 🛠️ Tech Stack
- **Frontend App**: Next.js, React, TypeScript, Chart.js, Vanilla CSS Modules (Glassmorphism UI)
- **Backend & Comms**: Next.js API Routes, Web Serial API (for direct browser-to-Arduino communication)
- **AI / LLM logic**: Local [Ollama](https://ollama.com/) running the `qwen3` model
- **Hardware Integration**: Arduino C++ firmware for reading analog bio-sensors.

## 🚀 Getting Started

### 1. Hardware Setup (Arduino)
1. Flash the `arduino/NeuroGuard_Firmware/NeuroGuard_Firmware.ino` sketch onto your Arduino board.
2. Connect your ECG sensor (e.g., AD8232) and EMG sensor to the analog pins defined in the sketch.
3. Keep the Arduino connected to your computer via USB.

### 2. Prerequisites
- **Node.js** (v18 or higher)
- **Ollama** installed locally to run the AI features

### 3. Running the Application
1. **Clone the repository:**
   ```bash
   git clone https://github.com/DAVID4977/NUROGUARD.git
   cd NUROGUARD/web
   ```

2. **Install web dependencies:**
   ```bash
   npm install
   ```

3. **Start your local AI (Ollama):**
   Make sure Ollama is running in the background. The app expects the `qwen3:4b-instruct-2507-q4_K_M` model to be available at `http://localhost:11434`.

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Connect and Scan:**
   - Open [http://localhost:3000](http://localhost:3000) in your browser.
   - Go to the **Dashboard**.
   - Click **Connect Arduino** in the top right, select your USB Serial Port, and watch your live data stream!

## 🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.
