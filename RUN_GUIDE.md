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

## 🔑 Login Credentials

### 🛡️ Admin Account (Pragnya Samal)
- **Email:** `admin@personalizedlearning.edu`
- **Password:** `password123`
- **Access:** Admin Dashboard (`/admin`), Student Roster, Subject Enrollment Analytics, System Administrator Profile (`/profile`).

### 🎓 Demo Student Account
- **Email:** `student@personalizedlearning.edu`
- **Password:** `password123`

### 🆕 Create a New Student Account
- Go to **[http://localhost:5173/register](http://localhost:5173/register)**.
- Fill in:
  - **Full Name**
  - **Email**
  - **Roll Number** (e.g. `CS202495`)
  - **Branch** (e.g. `Computer Science`)
  - **Primary Course** (e.g. `OOPS`, `Data Structures`, `Database Systems`)
  - **Password**
- Once created, open the **Admin Dashboard** (`/admin`) to immediately see the new student's signup date, time, roll number, and enrolled course!

---

## 🧪 Optional: Running Tests

To verify all backend unit tests:
```powershell
cd Backend
python -m pytest Backend/Tests
```
All 19 tests will run and show green `PASSED`.

---

## 🛑 How to Stop the Servers
In each terminal tab in VS Code, press **`Ctrl + C`** to stop the server.
