
import Search from './components/Search.jsx'
import {useState,useEffect} from "react";
import Spinner from "./components/Spinner.jsx";
import MovieCard from "./components/MovieCard.jsx";
import {useDebounce} from "react-use";
import {getTrendingMovies, updateSearchCount} from "./appwrite.js";

const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const API_OPTIONS = {
  method: 'GET',
    headers: {
      accept:  'application/json',
        Authorization: `Bearer ${API_KEY}`
    }
}


const App = () => {
    const [searchTerm,setSearchTerm] = useState('');
    const [errorMessage,setErrorMessage] = useState('');
    const [movieList,setMovieList] = useState([]);
    const [isLoading,setIsLoading] = useState(false);
    const [debouncedSearchTerm,setDebouncedSearchTerm] = useState('');
    const [trendingMovies,setTrendingMovies] = useState([]);


    ///---it debounce the search term like to search AVENGERS , previously for every new word there will be api call. now api call wll be after every 2seconds,
    //means api will call when i will stop writing for 500ms
    useDebounce(()=> setDebouncedSearchTerm(searchTerm), 500,[searchTerm]);

    const fetchMovies = async (query='') => {
        setIsLoading(true);
        setErrorMessage('');
        try{
            const endpoint = query ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`:`${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
            const response = await fetch(endpoint, API_OPTIONS);
            if(!response.ok){
                throw new Error(`FAILED TO FETCH`);
            }
            const data = await response.json();
            console.log('Fetched data:', data);

            if(data.Response === 'False'){
                setErrorMessage(data.Error || 'Failed to fetch');
                setMovieList([]);
                return;
            }
            setMovieList(data.results || [] );

            if (query && data.results.length > 0) {
                await updateSearchCount(query, data.results[0]);
            }
            }catch (error) {
            console.error(`Error Fetching Movies: ${error} . Please try again.`);
            setErrorMessage('error fetching movies  ....try later')
        }finally {
            setIsLoading(false);  ///----.>>>>>>>>>weather succes or fail finally we need to stop loading
        }
    }

    const loadTrendingMovies = async () => {
        try {
            const movies = await getTrendingMovies();
            setTrendingMovies(movies);
        }catch (e) {
            console.error(`Error Fetching Trending Movies: ${e} . Please try again.`);
        }
    }

    useEffect(() => {
        fetchMovies(debouncedSearchTerm);
    },[debouncedSearchTerm]);

    useEffect(() => {
        loadTrendingMovies();
    },[]);


    return (
    <main>
      <div className="pattern"/>
      <div className="wrapper">
        <header>
          <img src="hero.png" alt='Hero Banner'/>
            <h1><span className='text-gradient'>MOVIFY</span>😎</h1>
          <h2 className="text-center">Find <span className='text-gradient'>Movies</span> For Free</h2>

            <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
        </header>

          {trendingMovies.length > 0 && (
              <section className='trending'>
                  <h2 className='text-teal-200'>Trending Movies</h2>
                  <ul className='trending-list'>
                      {trendingMovies.map((movie, index) => (
                          <li key={movie.$id}>
                              <p>{index + 1}</p>
                              <img src={movie.poster_url} alt={movie.title} />
                          </li>
                      ))}
                  </ul>
              </section>
          )}




          <section className='all-movies'>
            <h2 className='text-teal-200'> All Movies</h2>
              {isLoading ? (
                  <Spinner/>
              ) : errorMessage ? (
                  <p className="text-red-500">{errorMessage}</p>
              ) : (
                  <ul>
                      {movieList.map((movie) => (
                          <MovieCard key={movie.id} movie={movie}/>
                      ))}
                  </ul>
              )}
          </section>

      </div>

    </main>
  )
}

export default App
