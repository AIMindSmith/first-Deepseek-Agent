# DeepSeek AI Chat Agent with Premium UI

This project is a premium, web-based chat application featuring a Python Flask backend and a modern glassmorphic frontend UI. It leverages the Nvidia API to run the high-performance DeepSeek model with real-time word-by-word streaming.

---

## 1. How the Agent Works

The application uses an OpenAI-compatible Python client pointing to the Nvidia endpoint.

To keep the application secure and prevent exposing credentials:
1. All private configurations (API Key and model URLs) are kept out of the source code.
2. They are stored locally in a `.env` file.
3. The `.gitignore` file is configured to ignore the `.env` file, ensuring that your secret keys are **never** uploaded to GitHub or included if you share the code as a ZIP file.

---

## 2. Setup & Configuration

### Step 1: Install Dependencies
Install all the required Python packages:
```bash
pip install -r requirements.txt
```

### Step 2: Set Up Environment Variables
Create a file named `.env` in the root folder of the project (this file is ignored by Git automatically) and add your keys:
```env
NVIDIA_API_KEY=YOUR_PRIVATE_NVIDIA_API_KEY
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
```

---

## 3. How to Run & Use the Application

### Step 1: Start the Backend Server
Run the Flask backend server from your terminal:
```bash
python app.py
```
The server will start running on **`http://127.0.0.1:5000`**.

### Step 2: Open the Chat Interface
Open your web browser and go to:
```
http://127.0.0.1:5000
```

### Step 3: Interacting with the Agent
- Use the quick-suggestion cards to send pre-defined prompts instantly.
- Type any custom question in the chat box. Press **Enter** to submit, or **Shift + Enter** for a new line.
- The agent will stream its reply back to you word-by-word in real-time.
- Use the trash bin icon in the header to clear the chat conversation history at any time.
