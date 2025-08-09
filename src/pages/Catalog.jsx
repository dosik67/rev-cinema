import React, { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { MoviesContext } from '../App'
import { useLocation, useNavigate } from 'react-router-dom'
import { FixedSizeGrid as Grid } from 'react-window'
import { motion } from 'framer-motion'
import { getAllEntries } from '../db'

export default function Catalog(){
  const { movies } = useContext(MoviesContext)
  const [query, setQuery] = useState('')
  const [userMap, setUserMap] = useState({})
  const containerRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(()=> {
    if(location.state && location.state.q){
      setQuery(location.state.q.toLowerCase())
      window.history.replaceState({}, document.title, location.pathname) // clear state
    }
  },[location])

  useEffect(()=> {
    const el = document.getElementById('global-search')
    if(el){
      const onInput = ()=> setQuery(el.value.trim().toLowerCase())
      el.addEventListener('input', onInput)
      return ()=> el.removeEventListener('input', onInput)
    }
  },[])

  useEffect(()=> {
    getAllEntries().then(arr => {
      const map = {}
      arr.forEach(a => { map[a.id] = a })
      setUserMap(map)
    })
  },[movies])

  const filtered = useMemo(()=> {
    if(!query) return movies
    return movies.filter(m => {
      const title = ((m.title||'') + ' ' + (m.russian||'')).toLowerCase()
      const year = (m.year||'').toLowerCase()
      const genres = (m.release_details && m.release_details.genres || []).join(' ').toLowerCase()
      return title.includes(query) || year.includes(query) || genres.includes(query)
    })
  },[movies, query])

  // simple responsive grid without react-window for nicer visuals here
  return (
    <div>
      <div className="mb-6">
        <input id="global-search" placeholder="Поиск в каталоге" className="search-hero" defaultValue={query} onKeyDown={(e)=>{ if(e.key==='Enter'){ setQuery(e.target.value.trim().toLowerCase()) } }} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {filtered.map((movie, idx)=>(
          <motion.div key={movie.id} initial={{opacity:0, y:8}} animate={{opacity:1, y:0}} transition={{delay: idx*0.02}} className="movie-card">
            <div className="aspect-2-3" onClick={()=>navigate('/movie/'+movie.id)}>
              {movie.poster ? <img src={movie.poster} alt={movie.title} /> : <div className="flex items-center justify-center h-full">No image</div>}
            </div>
            <div className="movie-meta">
              <div className="text-sm font-medium">{movie.russian || movie.title}</div>
              <div className="text-xs text-muted">{movie.year} • {(movie.rating||0).toFixed(1)}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
