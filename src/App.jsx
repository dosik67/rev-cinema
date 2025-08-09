import React, { useEffect, useState, createContext } from 'react'
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import Catalog from './pages/Catalog'
import MoviePage from './pages/MoviePage'
import LibraryPage from './pages/LibraryPage'
import { openDBClient } from './db'
import { motion } from 'framer-motion'
import HomeHero from './ui/HomeHero'

export const MoviesContext = createContext({ movies: [] })

export default function App(){
  const [movies, setMovies] = useState([])
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(()=> {
    fetch('/tmdb_movies_enriched.json')
      .then(r => r.json())
      .then(data => {
        data.forEach(m => {
          m.release_details = m.release_details || {}
          m.release_details.genres = m.release_details.genres || []
        })
        setMovies(data)
      })
    openDBClient()
  },[])

  return (
    <MoviesContext.Provider value={{ movies }}>
      <div className="min-h-screen flex flex-col">
        <header className="flex items-center justify-between p-4 sticky top-0 z-20" style={{backdropFilter:'saturate(120%) blur(6px)'}}>
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-medium cursor-pointer" onClick={()=>navigate('/')}>КиноКаталог</h1>
          </div>
          <nav className="flex items-center gap-2">
            <Link to="/library" className="btn-apple">Библиотека</Link>
            <Link to="/" className="btn-apple">Главная</Link>
          </nav>
        </header>

        <motion.main initial={{opacity:0}} animate={{opacity:1}} className="flex-1 p-6">
          <Routes>
            <Route path="/" element={<HomeHero />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/movie/:id" element={<MoviePage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="*" element={<div>Не найдено. <Link to='/'>На главную</Link></div>} />
          </Routes>
        </motion.main>

        <footer className="p-3 text-center text-sm text-muted">Данные хранятся в IndexedDB. Поиск в каталоге, экспорт/импорт — в библиотеке.</footer>
      </div>
    </MoviesContext.Provider>
  )
}
