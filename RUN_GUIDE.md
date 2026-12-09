# 🚀 How to Run LearnGraph AI in VS Code

Follow these simple, step-by-step instructions to run both the **Backend (FastAPI)** and **Frontend (React + Vite)** in Visual Studio Code.

---

## 📋 Prerequisites
Make sure you have the following installed on your system:
1. **Python 3.10+** (check with `python --version`)
2. **Node.js 18+ & npm** (check with `node -v` and `npm -v`)
3. **VS Code**

---

## 🛠️ Step 1: Open the Project in VS Code
1. Open **VS Code**.
2. Click **File** > **Open Folder...** (or press `Ctrl + K`, `Ctrl + O`).
3. Select the project folder:
   ```
   C:\CT-2\Personalized_learning
   ```

---

## 🐍 Step 2: Start the Backend (Terminal 1)

1. In VS Code, open a new terminal:
   - Press **`Ctrl + ~`** (or go to **Terminal** > **New Terminal**).
2. Run the following commands to navigate to the `Backend` directory and start the server:

```powershell
cd Backend
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

> **Note:** If dependencies are not yet installed, install them first with:
> ```powershell
> pip install fastapi uvicorn pydantic pytest
> ```

✅ The backend will start at: **`http://127.0.0.1:8000`**  
You should see: `Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)`

---

## ⚛️ Step 3: Start the Frontend (Terminal 2)

1. In VS Code, open a **second terminal tab** (click the **`+`** icon in the top-right of the terminal panel).
2. Run the following commands:

```powershell
cd frontend
npm install
npm run dev
```

✅ The frontend will start at: **`http://localhost:5173`**  
You should see: `Local: http://localhost:5173/`

---

## 🌐 Step 4: Open the App in Your Browser

Open your web browser (Chrome, Edge, etc.) and go to:
👉 **[http://localhost:5173](http://localhost:5173)**

---

## 🔑 Login & Sign Up Options

The system features **Role-Based Authentication** with dedicated tabs for **Student** and **Admin**:

### 🛡️ 1. Administrator Portal (Exclusive to Pragnya Samal)
- **Role Tab:** Select **Admin** on the Login or Sign Up page
- **Login Fields:**
  - **Administrator Name:** `Pragnya Samal`
  - **Admin Username / ID:** `pragnya.samal`
  - **Admin Password:** `Pragnya@Admin2026`
- **Security:** Only Pragnya Samal with these exact credentials can log into the Admin Portal (`/admin`). Any unauthorized attempt will be rejected.
- **Admin Setup / Reset:** You can configure or update your confidential password at `/register?role=admin`.

---

### 🎓 2. Student Portal
- **Role Tab:** Select **Student** on the Login or Sign Up page
- **Login Fields:**
  - **Student Full Name:** (e.g. `Student Learner`)
  - **Student Email Address:** (e.g. `student@personalizedlearning.edu`)
  - **Password:** `password123`
- **Student Sign Up:** New learners register at `/register?role=student` with their **Name**, **Email**, **Roll Number**, **Branch**, and **Primary Course Track** (`OOPS`, `Data Structures`, `Database Systems`).
- Students are strictly restricted from accessing `/admin`.

---

## 🧪 Optional: Running Tests

To verify all backend unit tests:
```powershell
cd Backend
python -m pytest Backend/Tests
```
All 19 tests will run and show green `PASSED`.

---

## 🌐 Deploying on Netlify

1. Connect the GitHub repository (`LearnGraph-AI`) to **Netlify**.
2. Netlify will automatically read [netlify.toml](file:///c:/CT-2/Personalized_learning/netlify.toml):
   - **Base directory:** `frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **SPA Redirects:** `/* -> /index.html (200)` via both `netlify.toml` and `frontend/public/_redirects` (fixes "Page Not Found" on `/login`, `/register`, and `/admin`).
3. *(Optional)* If you also host the FastAPI backend separately (e.g., Render/Railway), set environment variable `VITE_API_URL` in Netlify to your backend URL. If left unset, Login, Student Sign Up, and Admin Dashboard automatically run in **Cloud Browser Sync** mode.

---

## 🛑 How to Stop the Servers
In each terminal tab in VS Code, press **`Ctrl + C`** to stop the server.
