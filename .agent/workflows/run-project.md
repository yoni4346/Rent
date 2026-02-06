---
description: How to run the car rental system project
---

To run the car rental system project locally, follow these steps:

1.  **Open the projects root directory** in VS Code (`C:\Users\is\Desktop\internProject`).
2.  **Open a Terminal** (Ctrl + `).
3.  **Ensure dependencies are installed** (if not already):
    ```bash
    npm install
    cd car
    npm install
    cd ..
    ```
4.  **Run the development server**:
    // turbo
    ```bash
    npm run dev
    ```
    This command uses `concurrently` to start both:
    -   The **Backend** (Node.js/Express) at [http://localhost:5000](http://localhost:5000)
    -   The **Frontend** (React/Vite) at [http://localhost:5174](http://localhost:5174)

5.  **Access the Application**:
    Open your browser and go to [http://localhost:5174](http://localhost:5174).

> [!NOTE]
> Make sure your MongoDB is running locally at `mongodb://localhost:27017/car_rental` as specified in your `.env` file.
