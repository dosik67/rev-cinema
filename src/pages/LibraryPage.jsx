import React, { useEffect, useState, useContext } from 'react'
import { getAllEntries, deleteEntry, importAll, exportAll, getEntry, putEntry } from '../db'
import { MoviesContext } from '../App'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function LibraryPage(){
  const [entries, setEntries] = useState([])
  const { movies } = useContext(MoviesContext)
  const nav = useNavigate()
  const [sortBy, setSortBy] = useState('rating')

  useEffect(()=> {
    refresh()
  },[])

  async function refresh(){
    const all = await getAllEntries()
    setEntries(all)
  }

  async function remove(id){
    if(!confirm('Удалить фильм из библиотеки?')) return
    await deleteEntry(id)
    refresh()
  }

  async function doExport(){
    const json = await exportAll()
    const blob = new Blob([json], {type:'application/json'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href=url; a.download='movie_library_export.json'; a.click(); a.remove()
    URL.revokeObjectURL(url)
  }

  function onImportFile(e){
    const file = e.target.files[0]
    if(!file) return
    const reader = new FileReader()
    reader.onload = async ()=> {
      try {
        await importAll(reader.result)
        alert('Импорт завершён')
        refresh()
      } catch(err){
        alert('Ошибка импорта: '+err.message)
      }
    }
    reader.readAsText(file)
  }

  function sortEntries(entries){
    const sorted = [...entries]
    if(sortBy === 'rating'){
      sorted.sort((a,b)=>{
        const ra = a.rating !== undefined ? a.rating : -Infinity
        const rb = b.rating !== undefined ? b.rating : -Infinity
        return rb - ra
      })
    } else if(sortBy === 'year'){
      sorted.sort((a,b)=>{
        const ma = movies.find(m => String(m.id) === String(a.id))
        const mb = movies.find(m => String(m.id) === String(b.id))
        const ya = ma ? parseInt(ma.year) || 0 : 0
        const yb = mb ? parseInt(mb.year) || 0 : 0
        return yb - ya
      })
    } else if(sortBy === 'genre'){
      sorted.sort((a,b)=>{
        const ma = movies.find(m => String(m.id) === String(a.id))
        const mb = movies.find(m => String(m.id) === String(b.id))
        const ga = ma && ma.release_details.genres.length ? ma.release_details.genres[0] : ''
        const gb = mb && mb.release_details.genres.length ? mb.release_details.genres[0] : ''
        return ga.localeCompare(gb, 'ru')
      })
    }
    return sorted
  }

  async function addComment(movieId, text){
    if(!text) return
    const existing = await getEntry(movieId) || { comments: [] }
    const comments = existing.comments || []
    comments.unshift({ text, ts: Date.now() })
    await putEntry(movieId, { ...existing, comments, addedAt: Date.now() })
    refresh()
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={()=>nav(-1)} className="text-sm text-slate-300">← Назад</button>
        <h2 className="text-xl">Моя библиотека</h2>
        <div className="ml-auto flex gap-2 items-center">
          <label className="text-sm text-slate-300">
            Сортировать по:
            <select value={sortBy} onChange={(e)=>setSortBy(e.target.value)} className="ml-2 px-2 py-1 rounded bg-slate-700">
              <option value="rating">Рейтингу (мой)</option>
              <option value="year">Году</option>
              <option value="genre">Жанру</option>
            </select>
          </label>
          <button onClick={doExport} className="px-3 py-2 bg-slate-700 rounded">Экспорт</button>
          <label className="px-3 py-2 bg-slate-700 rounded cursor-pointer">
            Импорт
            <input type="file" accept="application/json" className="hidden" onChange={onImportFile} />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {entries.length === 0 && <div className="text-slate-400">Библиотека пуста</div>}
        {sortEntries(entries).map((e, idx)=>{
          const movie = movies.find(m => String(m.id) === String(e.id))
          if(!movie) return null
          return (
            <motion.div 
              key={e.id} 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: idx * 0.03 }}
              className="relative bg-slate-800 rounded-lg p-2 card-shadow"
            >
              <div onClick={()=>nav('/movie/'+e.id)} className="rounded-lg overflow-hidden cursor-pointer aspect-[2/3]">
                {movie.poster ? (
                  <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-slate-500 flex items-center justify-center h-full">No image</div>
                )}
              </div>
              <div className="mt-2">
                <h3 className="text-sm font-medium">{movie.russian || movie.title}</h3>
                <div className="text-xs text-slate-400">{movie.year} • {e.rating !== undefined ? e.rating.toFixed(1) : (movie.rating||0).toFixed(1)}</div>
              </div>
              <div className="flex gap-2 mt-2">
                <button onClick={()=>{ const r = prompt('Новая оценка (0-10):', e.rating||''); if(r!==null){ putRating(e.id, r).then(()=>refresh()) } }} className="px-2 py-1 bg-slate-700 rounded text-sm">Редактировать</button>
                <button onClick={()=>remove(e.id)} className="px-2 py-1 bg-rose-600 rounded text-sm">Удалить</button>
              </div>
              <div className="mt-3">
                <h4 className="text-xs text-slate-300 mb-1">Комментарии:</h4>
                <ul className="space-y-1 max-h-24 overflow-y-auto text-xs">
                  {(e.comments || []).map((c,i)=>(
                    <li key={i} className="bg-white-3 border border-white-5 rounded p-1">
                      {c.text}
                    </li>
                  ))}
                </ul>
                <form onSubmit={(ev)=>{ev.preventDefault(); const text = ev.target.comment.value; addComment(e.id, text); ev.target.comment.value='';}} className="mt-1 flex gap-1">
                  <input name="comment" placeholder="Новый комментарий" className="flex-1 px-2 py-1 rounded bg-slate-700 text-xs" />
                  <button type="submit" className="px-2 py-1 bg-slate-600 rounded text-xs">+</button>
                </form>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )

  async function putRating(id, r){
    const num = parseFloat(r)
    if(isNaN(num)) return
    const existing = await getEntry(id) || { comments: [] }
    await putEntry(id, { ...existing, rating: Number(num.toFixed(1)), addedAt: Date.now() })
  }
}
