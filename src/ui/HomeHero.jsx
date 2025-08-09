import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function HomeHero(){
  const navigate = useNavigate()
  const doSearch = (e) => {
    const q = e.target.value.trim()
    if(q.length === 0) return
    navigate('/catalog', { state: { q } })
  }
  return (
    <div className="flex flex-col items-center justify-center mt-20 space-y-6">
      <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} transition={{duration:0.4}}>
        <div className="search-hero" style={{width:'min(420px, 92vw)'}}>
          <input placeholder="Найти фильм, год или жанр" onKeyDown={(e)=>{ if(e.key==='Enter') doSearch(e) }} />
        </div>
      </motion.div>
      <motion.button
        initial={{opacity:0, y:10}}
        animate={{opacity:1, y:0}}
        transition={{delay:0.1, duration:0.4}}
        className="btn-apple text-base px-6 py-2"
        onClick={()=>navigate('/catalog')}
      >
        Показать все фильмы
      </motion.button>
    </div>
  )
}
