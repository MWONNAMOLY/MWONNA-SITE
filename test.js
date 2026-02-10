// Solid, bug-free implementation.
    // Behavior decisions:
    // - Typing in search filters artist buttons AND searches songs across all artists
    // - Hero (cover + name) will NOT change while typing to avoid visual jumpiness
    // - Hero only changes when user clicks an artist button or clicks a song card
    // - Pressing Enter:
    //    * if there's a visible artist button -> select the first visible artist
    //    * else if there's a song result -> select the first song (this will update hero)

    const data = [
      {
        id: 'ado', name: 'Ado', tags: 'jpop · utaite', headerImg: 'https://static.wikia.nocookie.net/nicodougasingers/images/b/b8/2025.01_%281_-_v1%29.jpg',
        songs: [
          {
            title: 'Fleeting Lullaby', album: 'Utattemita', cover: 'https://images.genius.com/99b89538f7290839bf46dcea5f360ca0.1000x1000x1.png',
            link: 'https://youtu.be/hyV1AJiFNyo?si=F69ZQe9FaiCuZiQx', segment: '1:25-1:26', speed: 12.88, detail: '14 Syllables in 1.009 Seconds'
          }
        ]
      },
      {
        id: '9lana', name: '9Lana', tags: 'jpop · utaite', headerImg: 'https://yt3.googleusercontent.com/MvaTJIXIiNIu59I0n1Ok_Gcp6JgFAS8PpzPyXRAUAMHytugnVcR0EULARNlq-bcybXDpxdIK=s900-c-k-c0x00ffffff-no-rj',
        songs: [
          {
            title: 'Only Way', album: '-', cover: 'https://images.genius.com/cec296d6a9babc36154ed8f3c5cebeab.1000x1000x1.png',
            link: 'https://www.youtube.com/watch?v=TGowEYYtKII', segment: '0:52-0:53', speed: 12.00, detail: '12 Syllables in 1.000 Second'
          },
          {
            title: 'Midnight Parade', album: '-', cover: 'https://images.genius.com/4121549d4903e070ec761eed99f93b90.1000x1000x1.png',
            link: 'https://youtu.be/_zJQAEdwJ9g?si=J7XPc8DfctC8dCMJ', segment: '0:35-0:36', speed: 10.63, detail: '12 Syllables in 1.129 Seconds'
          }
        ]
      },
      {
        id: 'eminem', name: 'Eminem', tags: 'hiphop · lyrical rapper', headerImg: 'https://i.scdn.co/image/ab6761610000e5eba00b11c129b27a88fc72f36b',
        songs: [
          {
            title: 'Unacommodating', album: 'Music To Be Murdered By', cover: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5rI1f9Pj61imZvFzQvHA0DzF8UH1iqAkJZcwSOy6FBQ&s=10',
            link: 'https://youtu.be/MHZGOJ1kysc?si=rwBGyaf6GXi0OVME', segment: '1:47-1:48', speed: 13.04, detail: '14 Syllables in 1.074 Seconds'
          }
        ]
      },
    ];

    // DOM refs
    const artistBarEl = document.getElementById('artistBar');
    const heroCoverEl = document.getElementById('heroCover');
    const heroNameEl = document.getElementById('heroName');
    const heroTagsEl = document.getElementById('heroTags');
    const songsListEl = document.getElementById('songsList');
    const songCountEl = document.getElementById('songCount');
    const sortBtnEl = document.getElementById('sortBtn');
    const searchInputEl = document.getElementById('artistSearch');

    let currentArtist = data[0];
    let sortDesc = true; // fastest first

    function init(){
      renderArtistButtons();
      attachSearchHandlers();
      renderSongs();
    }

    function renderArtistButtons(){
      artistBarEl.innerHTML = '';
      data.forEach((artist, idx)=>{
        const btn = document.createElement('button');
        btn.className = 'artist-btn' + (idx===0 ? ' active' : '');
        btn.innerText = artist.name;
        btn.setAttribute('data-name', artist.name.toLowerCase());
        btn.addEventListener('click', ()=>{
          // clicking an artist selects it, updates hero and clears search
          selectArtist(artist.id);
          clearSearch();
        });
        artistBarEl.appendChild(btn);
      });
    }

    function attachSearchHandlers(){
      if(!searchInputEl) return;
      searchInputEl.addEventListener('input', (e)=>{
        const q = (e.target.value || '').trim().toLowerCase();
        // filter artist buttons visually
        document.querySelectorAll('.artist-btn').forEach(b => {
          const name = b.getAttribute('data-name') || '';
          b.style.display = name.includes(q) ? '' : 'none';
        });
        // render songs according to query (global across artists if q non-empty)
        renderSongs(q);
      });

      searchInputEl.addEventListener('keydown', (e)=>{
        if(e.key === 'Enter'){
          // prefer to select first visible artist
          const firstArtist = document.querySelector('.artist-btn:not([style*="display: none"])');
          if(firstArtist){
            firstArtist.click();
            return;
          }
          // otherwise if there's at least one song result, click its card
          const firstSong = document.querySelector('.song');
          if(firstSong) firstSong.click();
        }
      });
    }

    function clearSearch(){
      if(searchInputEl) searchInputEl.value = '';
      // reset artist buttons visibility
      document.querySelectorAll('.artist-btn').forEach(b=> b.style.display = '');
    }

    function selectArtist(id){
      const artist = data.find(a=> a.id === id);
      if(!artist) return;
      currentArtist = artist;
      updateHero(artist);
      // mark active button
      document.querySelectorAll('.artist-btn').forEach(b=> b.classList.toggle('active', b.innerText === artist.name));
      // render songs of selected artist
      renderSongs();
    }

    function updateHero(artist){
      heroCoverEl.style.backgroundImage = artist.headerImg ? `url('${artist.headerImg}')` : `linear-gradient(90deg,#222,#111)`;
      heroNameEl.innerText = artist.name;
      heroTagsEl.innerText = artist.tags;
    }

    // renderSongs: if query empty -> show currentArtist songs
    // else -> show grouped matches across all artists (hero NOT changed while searching)
    function renderSongs(query){
      const q = (query || '').trim().toLowerCase();
      songsListEl.innerHTML = '';

      if(!q){
        const songs = [...currentArtist.songs].sort((a,b)=> sortDesc ? b.speed - a.speed : a.speed - b.speed);
        songCountEl.innerText = songs.length;
        if(songs.length === 0){
          const emp = document.createElement('div'); emp.style.color = 'var(--muted)'; emp.style.padding = '20px'; emp.innerText = 'No songs yet — add some to the data array.'; songsListEl.appendChild(emp); return;
        }
        songs.forEach(s=> songsListEl.appendChild(makeSongNode(s, currentArtist)));
        return;
      }

      // global search across artists
      let total = 0;
      data.forEach(artist => {
        const matches = artist.songs.filter(song => {
          const title = (song.title || '').toLowerCase();
          const album = (song.album || '').toLowerCase();
          return title.includes(q) || album.includes(q) || artist.name.toLowerCase().includes(q);
        });
        if(matches.length){
          total += matches.length;
          const section = document.createElement('div'); section.className = 'artist-section';
          const header = document.createElement('h4'); header.innerText = `${artist.name} · ${artist.tags}`; section.appendChild(header);
          matches.sort((a,b)=> sortDesc ? b.speed - a.speed : a.speed - b.speed);
          matches.forEach(s=> section.appendChild(makeSongNode(s, artist)));
          songsListEl.appendChild(section);
        }
      });

      songCountEl.innerText = total;
      if(total === 0){
        const emp = document.createElement('div'); emp.style.color = 'var(--muted)'; emp.style.padding = '20px'; emp.innerText = 'No matching songs found.'; songsListEl.appendChild(emp);
      }
    }

    function makeSongNode(song, artist){
      const el = document.createElement('div'); el.className = 'song'; el.style.cursor = 'pointer';
      const cover = document.createElement('div'); cover.className = 'cover'; cover.style.backgroundImage = `url('${song.cover || ''}')`;
      const meta = document.createElement('div'); meta.className = 'meta';
      const title = document.createElement('h5'); title.innerText = song.title || '(untitled)';
      const album = document.createElement('div'); album.className = 'album'; album.innerText = `Album: ${song.album || '(single)'}`;
      const details = document.createElement('div'); details.className = 'details';
      const sps = document.createElement('div'); sps.className = 'sps'; sps.innerText = `${Number(song.speed || 0).toFixed(2)} SPS`;
      const segment = document.createElement('div'); segment.innerText = `fastest: ${song.segment || '-'}`;
      const detail = document.createElement('div'); detail.innerText = song.detail || '';
      details.appendChild(sps); details.appendChild(segment); details.appendChild(detail);
      meta.appendChild(title); meta.appendChild(album); meta.appendChild(details);

      const actions = document.createElement('div'); actions.style.display='flex'; actions.style.flexDirection='column'; actions.style.gap='8px';
      const link = document.createElement('a'); link.className='link-btn'; link.href = song.link || '#'; link.target = '_blank'; link.innerText = 'watch';
      link.addEventListener('click', (ev)=> ev.stopPropagation());
      actions.appendChild(link);

      el.appendChild(cover); el.appendChild(meta); el.appendChild(actions);

      // clicking a song selects its artist, updates hero and clears search
      el.addEventListener('click', ()=>{
        selectArtist(artist.id);
        clearSearch();
        // scroll hero into view
        document.querySelector('.hero')?.scrollIntoView({behavior: 'smooth'});
      });

      return el;
    }

    // sort toggle
    sortBtnEl.addEventListener('click', ()=>{
      sortDesc = !sortDesc;
      sortBtnEl.innerText = 'Sort: ' + (sortDesc ? 'fastest' : 'slowest');
      renderSongs(searchInputEl?.value || '');
    });

    // social menu
    document.getElementById('dotsBtn')?.addEventListener('click', ()=> document.getElementById('socialMenu')?.classList.toggle('show'));

    // initialize
    init();

    // debug note
    console.log('Template ready — SPS = syllables per second. Author: MWONNA');