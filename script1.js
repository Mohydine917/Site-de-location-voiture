const container = document.getElementById('container');
const registerBtn = document.getElementById('register');
const loginBtn = document.getElementById('login');

// Base de donnée initila
const users = JSON.parse(localStorage.getItem('users')) || [
  {
    email: "admin@gmail.com",
    password: "1234",
    role: "admin",
  },
  {
    email: "user@example.com",
    password: "user123",
    role: "user",
  },
];

// Màj dyal localStorage m3a les utilisateurs
function saveUsersToLocalStorage() {
  localStorage.setItem('users', JSON.stringify(users));
}

// Bach nbasculi mabin signin w signup
if (registerBtn && loginBtn) {
  registerBtn.addEventListener('click', () => {
    container.classList.add("active");
  });

  loginBtn.addEventListener('click', () => {
    container.classList.remove("active");
  });
}

// Gestion de l'inscription
const signUpForm = document.querySelector('.sign-up form');
if (signUpForm) {
  signUpForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = signUpForm.querySelector("input[placeholder='Name']").value;
    const email = signUpForm.querySelector("input[placeholder='Email']").value;
    const password = signUpForm.querySelector("input[placeholder='Password']").value;

    // t2kd wach l'utilisateur existe déjà
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
      alert("Cet utilisateur existe déjà. Veuillez vous connecter.");
      return;
    }

    //  nzid utilisateur jdid
    users.push({ email, password, role: "user", date: new Date().toLocaleString() });
    saveUsersToLocalStorage(); // Sauvegarde dans le localStorage
    alert("Inscription réussie ! Vous pouvez maintenant vous connecter.");
    container.classList.remove("active"); // Passe automatiquement au formulaire de connexion
  });
}

// cnx
const signInForm = document.querySelector('.sign-in form');
if (signInForm) {
  signInForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = signInForm.querySelector("input[placeholder='Email']").value;
    const password = signInForm.querySelector("input[placeholder='Password']").value;

    // t2kd mn les informations d'identification
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
      // Enregistri la tentative de connexion dans localStorage
      const formSubmissions = JSON.parse(localStorage.getItem('formSubmissions')) || [];
      formSubmissions.push({ type: 'Connexion', email, date: new Date().toLocaleString() });
      localStorage.setItem('formSubmissions', JSON.stringify(formSubmissions));

      if (user.role === "admin") {
        alert("Bienvenue, Admin !");
        window.location.href = "dashboard-admin.html"; // kirj3 l dashboard admin
      } else {
        alert(`Bienvenue, ${email} !`);
        window.location.href = "index.html"; // kirj3 l page dyal l'acceuil
      }
    } else {
      alert("Email ou mot de passe incorrect.");
    }
  });
}
