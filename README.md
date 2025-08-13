# Online Poll System

An interactive web application built with React, Redux, and TypeScript that allows users to vote on a poll and view dynamic, real-time results.

---

### 🚀 Project Overview

This project is a dynamic, single-page application that simulates a real-world online polling platform. The primary goal was to build a modern, responsive frontend that integrates with an external API and uses Redux for efficient state management. The application features a clean, minimalist user interface designed for a seamless and intuitive user experience.

---

### ✨ Key Features

* **API Data Integration:** Fetches poll questions and options from an external API to display dynamic content.
* **Redux State Management:** Uses Redux Toolkit to manage the application's state, including poll data and vote counts.
* **Interactive Voting:** Users can cast a vote by clicking an option, which triggers an update to the UI.
* **Dynamic Results Visualization:** The results are displayed in a real-time, simple CSS-based bar chart that dynamically updates as votes are submitted.
* **Responsive Design:** The application's interface is fully responsive, providing an optimal viewing experience on both desktop and mobile devices.

---

### 💻 Technologies Used

* **React:** For building the component-based user interface.
* **Redux Toolkit:** To handle predictable and centralized state management.
* **TypeScript:** To ensure type safety and write more robust, maintainable code.
* **Plain CSS:** For a lightweight and performant, component-based styling approach.

---

### 🏗️ Architecture & Design Decisions

* **Component-Based Architecture:** The application is structured into modular components (`App`, `Poll`, `PollOptions`, `PollResults`), which promotes reusability and maintainability.
* **API Strategy:** To meet the project's time constraints, a strategic decision was made to use an external API for **data fetching** (`GET` requests) while simulating vote submissions (`POST` requests) to demonstrate a full understanding of the API lifecycle.
* **Minimalist UX/UI:** A "Minimalist & Focused" design was chosen to prioritize usability and performance. The clean layout and simple color palette (`#F4F6F8`, `#282C34`, `#5B86E5`) ensure a professional and clutter-free experience.

---

### ⚙️ How to Run Locally

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/your-username/your-repo-name.git](https://github.com/your-username/your-repo-name.git)
    cd your-repo-name
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Start the application:**
    ```bash
    npm start
    ```
    The application will open in your browser at `http://localhost:3000`.