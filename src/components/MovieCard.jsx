import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function MovieCard({movie, userRating}){
  const nav = useNavigate()
  return (
    <div onClick={()=>nav('/movie/'+movie.id)} className="movie-card cursor-pointer">
      <div className="aspect-2-3">
        {movie.poster ? <img src={movie.poster} alt={movie.title} /> : <div className="flex items-center justify-center h-full">No image</div>}
      </div>
      <div className="movie-meta">
        <h3 className="text-sm font-medium">{movie.russian || movie.title}</h3>
        <div className="text-xs text-muted">{movie.year} • {(userRating!==undefined?userRating:(movie.rating||0)).toFixed(1)}</div>
      </div>
    </div>
  )
}
