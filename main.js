import './style.css'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://sortkqgkatzxlkuyaqyu.supabase.co'
const supabaseKey = 'sb_publishable_KVLR5Lz0J4bR-B4ZiXxchQ_8z3khNt3'

const supabase = createClient(supabaseUrl, supabaseKey)
document.querySelector('#app').innerHTML = `
  <header>
    <div class="nav">
      <h1>FILM<span>HUB</span></h1>
    <button id="adminBtn">Admin Login</button>
<button id="logoutBtn" class="hidden">Logout</button>
    </div>

    <section class="hero">
      <h2>Discover Your Next Movie</h2>
      <p>Explore movies and visit their official download pages.</p>
      <input id="search" placeholder="Search movies..." />
    </section>
  </header>

  <main>
    <h2>Latest Movies</h2>
    <div id="movies" class="movies"></div>
  </main>
  <div id="login" class="modal hidden">
    <div class="modal-content">
      <button id="loginClose" class="close">✕</button>
      <h2>Admin Login</h2>

      <form id="loginForm">
        <input id="loginEmail" type="email" placeholder="Admin email" required />
        <input id="loginPassword" type="password" placeholder="Password" required />
        <button type="submit">Login</button>
      </form>
    </div>
  </div>
  <div id="admin" class="modal hidden">
    <div class="modal-content">
      <button id="closeBtn" class="close">✕</button>
      <h2>Add New Movie</h2>

      <form id="movieForm">
        <input id="name" placeholder="Movie name" required />
        <input id="year" placeholder="Release year" />
        <input id="quality" placeholder="Quality (HD, 1080p...)" />
        <input id="poster" placeholder="Poster image URL" />
        <input id="link" placeholder="Authorized download page URL" required />
        <button type="submit">Add Movie</button>
      </form>
    </div>
  </div>
`

let movies = []
const adminUID = '3421d583-1057-46d2-ae39-d17ad41569bb'

const loginModal = document.querySelector('#login')
const adminModal = document.querySelector('#admin')
const adminBtn = document.querySelector('#adminBtn')
const logoutBtn = document.querySelector('#logoutBtn')

adminBtn.onclick = () => {
  loginModal.classList.remove('hidden')
}

document.querySelector('#loginClose').onclick = () => {
  loginModal.classList.add('hidden')
}

logoutBtn.onclick = async () => {
  await supabase.auth.signOut()
  location.reload()
}

document.querySelector('#loginForm').onsubmit = async event => {
  event.preventDefault()

  const email = document.querySelector('#loginEmail').value
  const password = document.querySelector('#loginPassword').value

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) {
    alert(error.message)
    return
  }

  if (data.user.id !== adminUID) {
    await supabase.auth.signOut()
    alert('You are not the admin!')
    return
  }

  loginModal.classList.add('hidden')
  adminBtn.textContent = '+ Add Movie'
  adminBtn.onclick = () => adminModal.classList.remove('hidden')
  logoutBtn.classList.remove('hidden')
  alert('Admin login successful!')
}
const movieArea = document.querySelector('#movies')
async function loadMovies() {
  const { data, error } = await supabase
    .from('movies')
    .select('*')
    .order('id', { ascending: false })

  if (error) {
    console.error(error)
    return
  }

  movies = data
  displayMovies()
}
function displayMovies(search = '') {
  const filtered = movies.filter(movie =>
    movie.name.toLowerCase().includes(search.toLowerCase())
  )

  movieArea.innerHTML = filtered.length
    ? filtered.map((movie, index) => `
      <article class="movie-card">
        <img src="${movie.poster || 'https://placehold.co/300x420/172033/ffffff?text=Movie+Poster'}" alt="${movie.name}">
        <div class="movie-info">
          <h3>${movie.name}</h3>
          <p>${movie.year} • ${movie.quality}</p>
          <a href="${movie.link}" target="_blank" rel="noopener noreferrer">Visit Download Page ↗</a>
          <button class="delete" data-index="${index}">Delete</button>
        </div>
      </article>
    `).join('')
    : '<p>No movies added yet.</p>'
}

document.querySelector('#closeBtn').onclick = () =>
  document.querySelector('#admin').classList.add('hidden')

document.querySelector('#movieForm').onsubmit = async event => {
  event.preventDefault()

  const newMovie = {
    name: document.querySelector('#name').value,
    year: document.querySelector('#year').value,
    quality: document.querySelector('#quality').value,
    poster: document.querySelector('#poster').value,
    link: document.querySelector('#link').value
  }

  const { error } = await supabase
    .from('movies')
    .insert([newMovie])

  if (error) {
    alert(error.message)
    return
  }

  await loadMovies()
  event.target.reset()
  document.querySelector('#admin').classList.add('hidden')
}

document.querySelector('#search').oninput = event =>
  displayMovies(event.target.value)

movieArea.onclick = event => {
  if (event.target.classList.contains('delete')) {
    movies.splice(Number(event.target.dataset.index), 1)
    displayMovies(document.querySelector('#search').value)
  }
}

loadMovies()
const { data: authData } = await supabase.auth.getSession()

if (authData.session) {
  const { data } = await supabase.auth.getUser()

  if (data.user?.id === adminUID) {
    adminBtn.textContent = '+ Add Movie'
    adminBtn.onclick = () => adminModal.classList.remove('hidden')
    logoutBtn.classList.remove('hidden')
  }
}