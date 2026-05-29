# 🚀 GitHub Profile Finder

A modern and responsive GitHub Profile Finder built using **HTML**, **Tailwind CSS**, and **Vanilla JavaScript**.

Search any GitHub username to explore their profile, repositories, followers, and activity in a clean, production-style UI.

---

## 🌐 Live Demo

🔗 Vercel Deployment: `https://your-vercel-link.vercel.app`

> Replace the above link with your actual Vercel deployment URL.

---

## ✨ Features

### 🔍 Search GitHub Users

* Search any public GitHub profile instantly
* Fetches live data from the GitHub REST API

### 👤 Profile Information

Displays:

* Avatar
* Full name
* Username
* Bio
* Company
* Location
* Website
* Twitter username
* Join date

### 📊 GitHub Statistics

* Public repositories
* Followers
* Following count

### 📁 Repository Explorer

* View user repositories
* Repository descriptions
* Stars count
* Fork count
* Language badges
* Last updated time

### ⚡ Interactive Features

* Sort repositories by:

  * Latest Updated
  * Most Stars
* Load More repositories
* Copy GitHub profile link
* Smooth animations and transitions
* Loading states
* Error handling
* Responsive layout

### 🌙 Theme Support

* Dark / Light mode toggle
* Theme persistence using localStorage

---

## 🛠️ Tech Stack

* HTML5
* Tailwind CSS
* Vanilla JavaScript
* GitHub REST API
* Day.js

---

## 📸 Screenshots

### 🖥️ Home UI

```md id="1y9dqn"
![Home UI](./screenshots/home.png)
```

### 🔍 Search Results

```md id="omlcn0"
![Search Results](./screenshots/results.png)
```

### 🌙 Dark Mode

```md id="14xfl6"
![Dark Mode](./screenshots/darkmode.png)
```

> Create a `screenshots` folder in your project and place your images there.

---

## 📂 Project Structure

```bash id="78dtyn"
github-profile-finder/
│
├── index.html
├── style.css
├── script.js
├── config.js
├── screenshots/
│   ├── home.png
│   ├── results.png
│   └── darkmode.png
│
└── README.md
```

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the Repository

```bash id="nvmjlwm"
git clone https://github.com/itzbalajix/github-profile-finder.git
```

### 2️⃣ Open the Project

Open the folder in VS Code.

### 3️⃣ Run the Project

Use Live Server or open `index.html` directly in the browser.

---

## 🔑 GitHub API Configuration

The app works without a token.

Example:

```js id="z6vshz"
const CONFIG = {
  BASE_URL: "https://api.github.com",
  REPOS_PER_PAGE: 9,
};
```

---

## ⚠️ Important Note

Never expose GitHub Personal Access Tokens in frontend projects.

Frontend JavaScript is publicly visible in the browser.

---

## 📱 Responsive Design

Fully responsive across:

* Desktop
* Tablet
* Mobile devices

---

## 🚀 Future Improvements

* GitHub contribution graph
* Pinned repositories
* User activity feed
* Advanced filtering
* Repository search
* Better light mode design
* Pagination improvements

---

## 🤝 Contributing

Pull requests are welcome.

For major changes, please open an issue first to discuss what you would like to change.

---

## 📄 License

This project is open-source and available under the MIT License.

---

## 👨‍💻 Author

**Balaji**

Aspiring Full-Stack Developer passionate about building modern web applications.

* GitHub: https://github.com/itzbalajix
* LinkedIn: https://www.linkedin.com/in/balaji-m-131573353/

---

⭐ If you like this project, consider giving it a star on GitHub!
