import React from 'react'


const Search = ({searchTerm,setSearchTerm}) => {

  return (
    <div className='search'>
      <img src="search.svg" alt='Search' />
      <input
        type='text'
        placeholder="Search Here"
        value={searchTerm}
        onChange={(e)=>{setSearchTerm(e.target.value)}}
      />
    </div>
  )
}
export default Search
