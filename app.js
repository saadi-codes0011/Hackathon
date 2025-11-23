/* ======== SELECT ELEMENTS ======== */
const signupName = document.getElementById("signup-name");
const signupEmail = document.getElementById("signup-email");
const signupPassword = document.getElementById("signup-password");
const signupBtn = document.getElementById("signup-btn");

const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const loginBtn = document.getElementById("login-btn");

const logoutBtn = document.getElementById("logout-btn");
const userNameSpan = document.getElementById("user-name");

const postText = document.getElementById("post-text");
const postImage = document.getElementById("post-image");
const postBtn = document.getElementById("post-btn");

const postsContainer = document.getElementById("posts-container");
const searchBox = document.getElementById("search-box");
const sortOptions = document.getElementById("sort-options");

/* ======== INITIALIZE ======== */
let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let posts = JSON.parse(localStorage.getItem("posts")) || [];

/* ======== SIGNUP LOGIC ======== */
if (signupBtn) {
  signupBtn.addEventListener("click", () => {
    const name = signupName.value.trim();
    const email = signupEmail.value.trim();
    const password = signupPassword.value.trim();

    if (!name || !email || !password) return alert("Please fill all fields!");
    if (users.some(u => u.email === email)) return alert("Email already exists!");

    users.push({ name, email, password });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Signup successful! Please login.");
    window.location.href = "login.html";
  });
}

/* ======== LOGIN LOGIC ======== */
if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    const email = loginEmail.value.trim();
    const password = loginPassword.value.trim();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) return alert("Invalid email or password!");

    currentUser = user;
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    window.location.href = "feed.html";
  });
}

/* ======== FEED LOGIC ======== */
if (userNameSpan) {
  if (!currentUser) window.location.href = "login.html";
  userNameSpan.textContent = currentUser.name;
}

/* ======== LOGOUT ======== */
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
  });
}

/* ======== CREATE POST ======== */
if (postBtn) {
  postBtn.addEventListener("click", () => {
    const text = postText.value.trim();
    const image = postImage.value.trim();

    if (!text && !image) return alert("Post cannot be empty!");

    const newPost = {
      id: Date.now(),
      user: currentUser.name,
      text,
      image,
      likes: 0,
      liked: false,
      date: new Date().toISOString()
    };

    posts.unshift(newPost);
    localStorage.setItem("posts", JSON.stringify(posts));

    postText.value = "";
    postImage.value = "";
    renderPosts();
  });
}

/* ======== RENDER POSTS ======== */
function renderPosts(filter = "") {
  if (!postsContainer) return;
  postsContainer.innerHTML = "";

  let filteredPosts = posts;

  if (filter) {
    filteredPosts = filteredPosts.filter(post =>
      post.text.toLowerCase().includes(filter.toLowerCase())
    );
  }

  const sort = sortOptions?.value;
  if (sort === "latest") filteredPosts.sort((a, b) => b.id - a.id);
  else if (sort === "oldest") filteredPosts.sort((a, b) => a.id - b.id);
  else if (sort === "most-liked") filteredPosts.sort((a, b) => b.likes - a.likes);

  filteredPosts.forEach(post => {
    const div = document.createElement("div");
    div.className = "bg-white p-4 rounded-lg shadow flex flex-col space-y-2";

    const header = document.createElement("div");
    header.className = "flex justify-between items-center";

    const userSpan = document.createElement("span");
    userSpan.textContent = post.user;
    userSpan.className = "font-bold text-blue-600";

    const dateSpan = document.createElement("span");
    dateSpan.textContent = new Date(post.date).toLocaleString();
    dateSpan.className = "text-sm text-gray-500";

    header.appendChild(userSpan);
    header.appendChild(dateSpan);

    const textPara = document.createElement("p");
    textPara.textContent = post.text;

    div.appendChild(header);
    div.appendChild(textPara);

    if (post.image) {
      const img = document.createElement("img");
      img.src = post.image;
      img.className = "rounded-lg max-h-64 w-full object-cover mt-2";
      div.appendChild(img);
    }

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "flex justify-between items-center mt-2";

    const likeBtn = document.createElement("button");
    likeBtn.innerHTML = post.liked ? `❤️ ${post.likes}` : `🤍 ${post.likes}`;
    likeBtn.addEventListener("click", () => {
      post.liked = !post.liked;
      post.likes += post.liked ? 1 : -1;
      localStorage.setItem("posts", JSON.stringify(posts));
      renderPosts(searchBox?.value);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to delete this post?")) {
        posts = posts.filter(p => p.id !== post.id);
        localStorage.setItem("posts", JSON.stringify(posts));
        renderPosts(searchBox?.value);
      }
    });

    actionsDiv.appendChild(likeBtn);
    actionsDiv.appendChild(deleteBtn);
    div.appendChild(actionsDiv);

    postsContainer.appendChild(div);
  });
}

/* ======== SEARCH & SORT ======== */
if (searchBox) searchBox.addEventListener("input", () => renderPosts(searchBox.value));
if (sortOptions) sortOptions.addEventListener("change", () => renderPosts(searchBox.value));

renderPosts();
