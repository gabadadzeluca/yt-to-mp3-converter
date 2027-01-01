import { useRef, useState } from 'react';
import axios from 'axios';
import styles from './Search.module.css';
import images from '../../utls/images';
import {urlResultInterface} from '../../utls/urlResultObject';

const YOUTUBE_VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
]);

export function extractYoutubeId(url: string | URL): string | null {
  try {
    const raw = typeof url === 'string' ? url.trim() : url.toString();
    if (!raw) return null;
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const videoUrl = new URL(normalized);
    const host = videoUrl.hostname.toLowerCase();
    let candidate: string | null = null;

    if (host === 'youtu.be') {
      const watchId = videoUrl.searchParams.get('v');
      const segment = videoUrl.pathname.split('/').filter(Boolean)[0] ?? null;
      candidate = segment === 'watch' && watchId ? watchId : segment;
    } else if (YOUTUBE_HOSTS.has(host)) {
      const watchId = videoUrl.searchParams.get('v');
      if (watchId) {
        candidate = watchId;
      } else {
        const match = videoUrl.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?#]+)/);
        candidate = match ? match[1] : null;
      }
    }

    return candidate && YOUTUBE_VIDEO_ID_RE.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export default function Search(props:{
  setUrlResult: (urlResult: urlResultInterface|null)=>void;
  setRequestLimitError: (boolean: boolean) => void;
}) {
  const {setUrlResult, setRequestLimitError} = props;
  const inputUrlRef = useRef<HTMLInputElement>(null)
  const[urlError, setUrlError] = useState<boolean>(false);

  const handleSubmit = (e: React.MouseEvent) => {
    e.preventDefault();
    setRequestLimitError(false);
    if(inputUrlRef.current?.value == '') return;
    const id = parseYoutubeId(inputUrlRef.current?.value ?? '');
    if(inputUrlRef.current?.value) inputUrlRef.current.value = ''; //clear out the input field
    setUrlResult(null); // reset url result
    if(id) makeRequest(id);
    else setUrlError(true);
  }
  const makeRequest = async (id:string) => {
    const options = {
      method: 'GET',
      url: 'https://youtube-mp36.p.rapidapi.com/dl',
      params: {id: `${id}`},
      headers: {
        'X-RapidAPI-Key': process.env.REACT_APP_API_KEY,
        'X-RapidAPI-Host': 'youtube-mp36.p.rapidapi.com'
      }
    };
    try{
      const response = await axios.request(options);
      setUrlResult(response.data);
    }catch(error: any){
      if(error.response.status === 429) setRequestLimitError(true);
    }
  }
  const parseYoutubeId = (url: string|URL): string | null => {
    const id = extractYoutubeId(url);
    setUrlError(!id);
    return id;
  }

  return (
    <div className={styles.searchDiv}>
      <div className={styles.imgDiv}>
        <img src={images.ytlogo} />
      </div>
      <form>
        <input type='text' 
          placeholder='Paste YT link'
          ref={inputUrlRef}
          className={styles.input}
        />
        <button 
          type='submit'
          onClick={handleSubmit} 
          className={styles.button}
         >
        </button>
      </form>
      {urlError ? 
        (
          <div className={styles.error}>
            <h3>Invalid URL</h3>
            <p>Use one of these formats:</p>
            <p>https://<b>www.youtube.com</b>/watch?v=dQw4w9WgXcQ</p>
            <p>https://<b>youtu.be</b>/watch?v=dQw4w9WgXcQ</p>
          </div>
        )
        :
        null
      }
    </div>
  );
}