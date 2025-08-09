import React, { useContext, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MoviesContext } from '../App'
import { getEntry, putEntry } from '../db'
import { motion } from 'framer-motion'

export default function MoviePage(){
  const { id } = useParams()
  const navigate = useNavigate()
  const { movies } = useContext(MoviesContext)
  const [movie, setMovie] = useState(null)
  const [userEntry, setUserEntry] = useState({ comments: [] })
  const [rating, setRating] = useState('')

  useEffect(()=>{
    const m = movies.find(x => String(x.id) === String(id))
    setMovie(m || null)
    getEntry(id).then(e => {
      if(e){
        setUserEntry(e)
        if(e.rating) setRating(e.rating)
      } else {
        setUserEntry({ comments: [] })
      }
    })
  },[id, movies])

  if(!movie) return <div>Фильм не найден</div>

  async function saveRating(newRating){
    const existing = await getEntry(movie.id) || { comments: [] }
    const entry = await putEntry(movie.id, { 
      ...existing, 
      rating: Number(Number(newRating).toFixed(1)), 
      addedAt: Date.now() 
    })
    setUserEntry(entry)
    setRating(newRating)
  }

  async function addComment(text){
    if(!text) return
    const existing = await getEntry(movie.id) || { comments: [] }
    const comments = existing.comments || []
    comments.unshift({ text, ts: Date.now() })
    const entry = await putEntry(movie.id, { 
      ...existing, 
      comments, 
      addedAt: Date.now() 
    })
    setUserEntry(entry)
  }

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="space-y-6">
      <button className="mb-4 text-sm text-slate-300" onClick={()=>navigate(-1)}>← Назад</button>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-1">
          <img src={movie.poster} alt={movie.title} className="w-full rounded-lg object-cover card-shadow" />
        </div>
        <div className="col-span-2">
          <h2 className="text-2xl font-semibold">{movie.russian || movie.title} <span className="text-sm text-slate-400">({movie.year})</span></h2>
          <div className="text-slate-300 mt-2 leading-relaxed">{movie.description}</div>
          <div className="mt-3 text-sm text-slate-400">Жанры: {(movie.release_details.genres || []).join(', ')}</div>

          <div className="mt-4 flex items-center gap-4">
            <label className="text-sm">Ваша оценка:</label>
            <input type="number" step="0.1" min="0" max="10" value={rating || ''} onChange={(e)=>saveRating(e.target.value)} className="px-3 py-2 rounded bg-slate-800" />
            <button onClick={async ()=>{ const existing = await getEntry(movie.id) || { comments: [] }; await putEntry(movie.id, { ...existing, addedAt: Date.now() }); alert('Добавлено в библиотеку') }} className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded">Добавить в библиотеку</button>
          </div>

          <section className="mt-6">
            <h3 className="font-medium">Комментарии</h3>
            <CommentForm onAdd={addComment} />
            <ul className="mt-3 space-y-2">
              {(userEntry.comments || []).map((c, idx)=>(
                <li key={idx} className="p-3 bg-white-3 rounded border border-white-5">
                  <div className="text-white/90">{c.text}</div>
                  <div className="text-xs text-slate-400 mt-1">{new Date(c.ts).toLocaleString()}</div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </motion.div>
  )
}

function CommentForm({onAdd}){
  const [text, setText] = useState('')
  return (
    <form onSubmit={(e)=>{e.preventDefault(); onAdd(text); setText('')}} className="mt-2">
      <textarea value={text} onChange={(e)=>setText(e.target.value)} className="w-full p-3 rounded bg-transparent border border-white-5" placeholder="Оставьте комментарий"></textarea>
      <div className="mt-2 flex gap-2">
        <button type="submit" className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded">Отправить</button>
      </div>
    </form>
  )
}
