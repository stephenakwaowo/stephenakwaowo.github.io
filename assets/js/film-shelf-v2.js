/* SA Portfolio V2 • physical collection enhancement; no music/TV dependencies. */
(() => {
  'use strict';
  const ART = {"1": {"path": "images/film-covers/001.webp", "kind": "poster", "source": "https://www.excite.co.jp/news/article/CinemasPlus_047465/"}, "2": {"path": "images/film-covers/002.webp", "kind": "criterion-candidate", "source": "https://www.walmart.com/ip/1505784192"}, "3": {"path": "images/film-covers/003.webp", "kind": "criterion-candidate", "source": "https://www.cultureclashrecords.com/715515266413.html"}, "4": {"path": "images/film-covers/004.webp", "kind": "criterion-candidate", "source": "https://mightychroma.me/review/620165ed-1f19-5566-b884-f4346c456d31"}, "5": {"path": "images/film-covers/005.webp", "kind": "criterion-candidate", "source": "https://bluraymania.com/en/products/neogranyennye-almazy-2019-4k-uhd-blu-ray-criterion"}, "6": {"path": "images/film-covers/006.webp", "kind": "criterion-candidate", "source": "https://www.criterion.com/films/34274-perfect-days"}, "7": {"path": "images/film-covers/007.webp", "kind": "poster", "source": "https://www.originalfilmart.co.uk/products/the-conversation-1974"}, "8": {"path": "images/film-covers/008.webp", "kind": "poster", "source": "https://www.impawards.com/2007/zodiac_xxlg.html"}, "9": {"path": "images/film-covers/009.webp", "kind": "poster", "source": "https://www.raptisrarebooks.com/product/the-godfather-paramount-pictures-original-movie-poster/?srsltid=AfmBOopoXSAz5ld7-1t8QieTkAxqG33Vm5nGUgzg1BkgF15-aGg1u_wd"}, "10": {"path": "images/film-covers/010.webp", "kind": "poster", "source": "https://filmartgallery.com/products/the-godfather-part-ii-godfather-part-2-7668"}, "11": {"path": "images/film-covers/011.webp", "kind": "criterion-candidate", "source": "https://jon-partridge.medium.com/criterion-review-memories-of-murder-508a71363bfd"}, "12": {"path": "images/film-covers/012.webp", "kind": "poster", "source": "https://www.ebay.com/itm/124274093422"}, "13": {"path": "images/film-covers/013.webp", "kind": "poster", "source": "https://www.cinemasterpieces.com/products/jaws-3"}, "14": {"path": "images/film-covers/014.webp", "kind": "criterion-candidate", "source": "https://www.criterion.com/films/29429-no-country-for-old-men"}, "15": {"path": "images/film-covers/015.webp", "kind": "criterion-candidate", "source": "https://www.cultureclashrecords.com/715515179515.html"}, "16": {"path": "images/film-covers/016.webp", "kind": "criterion-candidate", "source": "https://www.ebay.com/p/21046037161"}, "17": {"path": "images/film-covers/017.webp", "kind": "criterion-candidate", "source": "https://aulafilm.com/peliculas/272/persona"}, "18": {"path": "images/film-covers/018.webp", "kind": "criterion-candidate", "source": "https://www.criterion.com/films/27871-12-angry-men"}, "19": {"path": "images/film-covers/019.webp", "kind": "criterion-candidate", "source": "https://www.panteracine.com/high-and-low-akira-kurosawa-1963/"}, "20": {"path": "images/film-covers/020.webp", "kind": "poster", "source": "https://filmartgallery.com/products/heat-1119"}, "21": {"path": "images/film-covers/021.webp", "kind": "poster", "source": "https://artofthemovies.co.uk/products/captain-america-the-winters-soldier-2014"}, "22": {"path": "images/film-covers/022.webp", "kind": "poster", "source": "https://www.thenorthernlight.org/stories/movie-review-civil-war"}, "23": {"path": "images/film-covers/023.webp", "kind": "poster", "source": "https://wherever-i-look.com/movies/the-batman-2022-review-summary-with-spoilers?feed_id=8295"}, "24": {"path": "images/film-covers/024.webp", "kind": "poster", "source": "https://eiga.com/news/20200606/11/"}, "25": {"path": "images/film-covers/025.webp", "kind": "poster", "source": "https://printedoriginals.com/products/casino-1"}, "26": {"path": "images/film-covers/026.webp", "kind": "poster", "source": "https://www.prints4u.net/product/inglourious-basterds-movie-poster-classic-00s-vintage-poster-5/"}, "27": {"path": "images/film-covers/027.webp", "kind": "poster", "source": "https://filmartgallery.com/products/scarface-1119"}, "28": {"path": "images/film-covers/028.webp", "kind": "poster", "source": "https://moviepostermexico.com/products/poster-pelicula-good-will-hunting-1997"}, "29": {"path": "images/film-covers/029.webp", "kind": "poster", "source": "https://www.originalfilmart.com/products/there-will-be-blood"}, "30": {"path": "images/film-covers/030.webp", "kind": "criterion-candidate", "source": "https://www.criterion.com/films/34891-anora"}, "31": {"path": "images/film-covers/031.webp", "kind": "criterion-candidate", "source": "https://universeofentertainment.es/products/twin-peaks-fire-walk-with-me-4k-uhd-blu-ray-us-import"}, "32": {"path": "images/film-covers/032.webp", "kind": "criterion-candidate", "source": "https://www.criterion.com/films/31648-drylongso"}, "33": {"path": "images/film-covers/033.webp", "kind": "poster", "source": "https://tickets.pastlives.movie/"}, "34": {"path": "images/film-covers/034.webp", "kind": "criterion-candidate", "source": "https://www.zavvi.com/p/blu-ray/in-the-mood-for-love-2000-criterion-collection/13952219/"}, "35": {"path": "images/film-covers/035.webp", "kind": "criterion-candidate", "source": "https://www.dvdsreleasedates.com/movies/5982/The-Grand-Budapest-Hotel-2014.html"}, "36": {"path": "images/film-covers/036.webp", "kind": "criterion-candidate", "source": "https://www.zavvi.com/p/blu-ray/prince-of-broadway/16418959/"}, "37": {"path": "images/film-covers/037.webp", "kind": "criterion-candidate", "source": "https://www.filmihulluleffakauppa.com/fi/4k-uhd/thief-1981-4k-uhd?srsltid=AfmBOoqPcZbvEPnYCI2g1C3vbXQ1SQx4qiYuR-7b2bajLiEwRKLX-PRW"}, "38": {"path": "images/film-covers/038.webp", "kind": "poster", "source": "https://www.focusfeatures.com/in_bruges"}, "39": {"path": "images/film-covers/039.webp", "kind": "poster", "source": "https://www.fandango.com/y-tu-mama-tambien-children-of-men-150645/movie-photos-posters"}, "40": {"path": "images/film-covers/040.webp", "kind": "poster", "source": "https://filmartgallery.com/products/seven"}, "41": {"path": "images/film-covers/041.webp", "kind": "poster", "source": "https://www.senscritique.com/film/eternal_sunshine_of_the_spotless_mind/433183"}, "42": {"path": "images/film-covers/042.webp", "kind": "poster", "source": "https://www.thegardencinema.co.uk/film/nosferatu/"}, "43": {"path": "images/film-covers/043.webp", "kind": "poster", "source": "https://www.the-numbers.com/movie/Sinners-%282025%29"}, "44": {"path": "images/film-covers/044.webp", "kind": "poster", "source": "https://www.imdb.com/title/tt4846232/mediaviewer/rm2605405952/"}, "45": {"path": "images/film-covers/045.webp", "kind": "criterion-candidate", "source": "https://www.platekompaniet.no/film-tv/blu-ray/love-basketball-2000-the-criterion-collection-uk-import-blu-ray"}, "46": {"path": "images/film-covers/046.webp", "kind": "criterion-candidate", "source": "https://www.filmihulluleffakauppa.com/en/blu-ray/love-jones-1997-blu-ray"}, "47": {"path": "images/film-covers/047.webp", "kind": "poster", "source": "https://www.justwatch.com/fr/film/eyimofe-this-is-my-desire"}, "48": {"path": "images/film-covers/048.webp", "kind": "criterion-candidate", "source": "https://www.ubuy.gp/fr/product/FDOQWGS-the-before-trilogy-criterion-collection-blu-ray"}, "49": {"path": "images/film-covers/049.webp", "kind": "criterion-candidate", "source": "https://www.cienegacine.com/product/the-before-trilogy"}, "50": {"path": "images/film-covers/050.webp", "kind": "criterion-candidate", "source": "https://www.walmart.com/ip/55330465"}, "51": {"path": "images/film-covers/051.webp", "kind": "poster", "source": "https://www.originalfilmart.com/products/oppenheimer-2023"}, "52": {"path": "images/film-covers/052.webp", "kind": "poster", "source": "https://filmartgallery.com/products/the-hateful-eight"}, "53": {"path": "images/film-covers/053.webp", "kind": "poster", "source": "https://filmartgallery.com/products/the-thing-1"}, "54": {"path": "images/film-covers/054.webp", "kind": "poster", "source": "https://www.themoviedb.org/movie/9919-how-to-lose-a-guy-in-10-days/images/posters"}, "55": {"path": "images/film-covers/055.webp", "kind": "poster", "source": "https://www.rottentomatoes.com/m/all_the_presidents_men"}, "56": {"path": "images/film-covers/056.webp", "kind": "poster", "source": "https://www.rottentomatoes.com/m/minari"}, "57": {"path": "images/film-covers/057.webp", "kind": "poster", "source": "https://www.phoenixfilmfestival.com/blog/2023/12/poor-things-movie-review"}, "58": {"path": "images/film-covers/058.webp", "kind": "criterion-candidate", "source": "https://bluraymania.com/en/products/blow-out-1981-4k-uhd-blu-ray-criterion"}, "59": {"path": "images/film-covers/059.webp", "kind": "criterion-candidate", "source": "https://www.cineaste.com/winter2023/after-hours"}, "60": {"path": "images/film-covers/060.webp", "kind": "criterion-candidate", "source": "https://www.highsnobiety.com/p/dover-street-market-criterion-collaboration/"}, "61": {"path": "images/film-covers/061.webp", "kind": "criterion-candidate", "source": "https://www.dvdsreleasedates.com/movies/9753/parasite"}, "62": {"path": "images/film-covers/062.webp", "kind": "anniversary-candidate", "source": "https://www.walmart.com/ip/119880817"}, "63": {"path": "images/film-covers/063.webp", "kind": "poster", "source": "https://www.sonypictures.my/movies/caught-stealing"}, "64": {"path": "images/film-covers/064.webp", "kind": "poster", "source": "https://www.imdb.com/title/tt10640346/"}, "65": {"path": "images/film-covers/065.webp", "kind": "criterion-candidate", "source": "https://screenanarchy.com/2025/06/sorcerer-4k-review-friedkins-fury-road.html"}, "66": {"path": "images/film-covers/066.webp", "kind": "criterion-candidate", "source": "https://www.blu-ray.com/movies/Network-4K-Blu-ray/401187/"}, "67": {"path": "images/film-covers/067.webp", "kind": "poster", "source": "https://jurassic-park.fr/page-1-fiche-du-film-jurassic-park-de-steven-spielberg.html"}, "68": {"path": "images/film-covers/068.webp", "kind": "criterion-candidate", "source": "https://www.blu-ray.com/movies/It-Was-Just-an-Accident-4K-Blu-ray/404997/"}, "69": {"path": "images/film-covers/069.webp", "kind": "poster", "source": "https://www.posterpalace.com/products/black-panther"}, "70": {"path": "images/film-covers/070.webp", "kind": "poster", "source": "https://filmartgallery.com/products/avengers-infinity-war-1"}, "71": {"path": "images/film-covers/071.webp", "kind": "poster", "source": "https://www.imdb.com/title/tt0117060/mediaviewer/rm3243234304/"}, "72": {"path": "images/film-covers/072.webp", "kind": "poster", "source": "https://www.festival-cannes.com/en/f/eddington/"}, "73": {"path": "images/film-covers/073.webp", "kind": "poster", "source": "https://www.fandango.com/the-drama-2026-243663/movie-photos-posters"}, "74": {"path": "images/film-covers/074.webp", "kind": "poster", "source": "https://mubi.com/en/us/films/shiva-baby-2020"}, "75": {"path": "images/film-covers/075.webp", "kind": "criterion-candidate", "source": "https://www.criterion.com/films/27767-eating-raoul"}, "76": {"path": "images/film-covers/076.webp", "kind": "poster", "source": "https://www.fandango.com/the-substance-2024-236765/movie-photos-posters"}, "77": {"path": "images/film-covers/077.webp", "kind": "criterion-candidate", "source": "https://www.criterion.com/films/33246-wall-e"}};
  const FEATURED = [1,2,3,4,5,9,11,13,18,24,31,34,45,53,59,60,61,77];
  const $ = id => document.getElementById(id);
  const node = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const edition = f => f.criterion ? 'Criterion Collection' : f.steelbook ? 'Steelbook' : f.edition === '40th Anniversary' ? '40th Anniversary' : 'Physical edition';
  const kind = f => f.criterion ? 'criterion' : f.steelbook ? 'steelbook' : 'standard';
  const normalize = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const safeLink = (url, cls, text) => {
    const link = node('a',cls,text);
    link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    return link;
  };
  function init() {
    const films = Array.isArray(window.PHYSICAL_FILMS) ? window.PHYSICAL_FILMS : [];
    const rail = $('film-rail'), grid = $('film-grid'), collection = $('film-dialog');
    const search = $('film-search'), filter = $('film-filter'), browse = $('browse-films');
    if (!films.length || !rail || !grid || !collection || !search || !filter || !browse || rail.dataset.shelfV2) return;
    rail.dataset.shelfV2 = 'true'; grid.dataset.shelfV2 = 'true'; collection.classList.add('fs2-collection');
    const byPosition = new Map(films.map(f => [Number(f.position),f]));
    const detail = node('dialog','fs2-detail');
    detail.id='film-detail-v2'; detail.setAttribute('aria-labelledby','fs2-title');
    const shell=node('div','fs2-detail-shell');
    const close=node('button','fs2-close','×'); close.type='button'; close.setAttribute('aria-label','Close film details');
    const body=node('div','fs2-detail-body');
    shell.append(close,body); detail.append(shell); document.body.append(detail);
    let invoker=null;
    close.addEventListener('click',()=>detail.close());
    detail.addEventListener('click',e=>{if(e.target===detail)detail.close()});
    detail.addEventListener('close',()=>{if(invoker?.isConnected)invoker.focus({preventScroll:true});invoker=null});
    function makeArt(f, enlarged=false) {
      const a = ART[f.position] || {
      path: `images/film-covers/${String(f.position).padStart(3, '0')}.webp`,
      kind: 'poster'
    };
      const artwork=node('span','fs2-case'+(enlarged?' fs2-case-large':''));
      artwork.dataset.edition=kind(f);
      const fallback=node('span','fs2-art-unavailable',f.name);
      artwork.append(fallback);
      if (a?.path) {
        const img=node('img','fs2-art'); img.alt=''; img.decoding='async'; img.loading=enlarged?'eager':'lazy';
        img.addEventListener('load',()=>{artwork.dataset.loaded='true'});
        img.addEventListener('error',()=>{img.remove(); artwork.dataset.loaded='false'; artwork.classList.add('fs2-missing')});
        img.src=a.path; artwork.append(img);
      } else artwork.classList.add('fs2-missing');
      return artwork;
    }
      function openFilm(f,trigger) {
        invoker=trigger;const a=ART[f.position];
        const info=node('div','fs2-detail-info'), title=node('h2','fs2-title',f.name);
        title.id='fs2-title';
        const line=node('p','fs2-detail-meta',String(f.year)+'  ·  '+edition(f));
        const links=node('div','fs2-detail-links');
        if(f.url)links.append(safeLink(f.url,'fs2-letterboxd','View on Letterboxd ↗︎'));
        info.append(node('p','fs2-kicker','The physical collection'),title,line,links);
        body.replaceChildren(makeArt(f,true),info);
        if(!detail.open)detail.showModal();

        window.SA_ANALYTICS?.track('film_detail_view', {
        film_title: f.name,
        film_year: f.year,
        film_edition: edition(f)
    });
        close.focus({preventScroll:true});
      }
      function makeCard(f) {
      const button=node('button','film-slot fs2-card');button.type='button';
      button.dataset.position=String(f.position);button.dataset.edition=kind(f);
      button.setAttribute('aria-label',f.name+' ('+f.year+'), '+edition(f)+' — view details');
      const label=node('span','fs2-film-label',f.name);
      const specialty = f.criterion ? 'Criterion'
        : f.steelbook ? 'Steelbook'
        : f.edition === '40th Anniversary' ? '40th Anniversary'
        : '';

      const meta = node('span', 'fs2-film-meta',
        String(f.year) + (specialty ? ' · ' + specialty : '')
      );
      button.append(makeArt(f),label,meta);
      button.addEventListener('click',()=>openFilm(f,button));
      return button;
    }
    const featured=FEATURED.map(p=>byPosition.get(p)).filter(Boolean);
    rail.replaceChildren(...(featured.length?featured:films.slice(0,18)).map(makeCard));
    if($('film-count'))$('film-count').textContent=films.length+' FILMS';
    if($('film-dialog-title'))$('film-dialog-title').textContent=films.length+' films on the wall.';
    if(!Array.from(filter.options).some(o=>o.value==='standard')) {
      const opt=node('option','','Other physical editions');opt.value='standard';filter.append(opt);
    }
    function renderGrid() {
      const q=normalize(search.value), mode=filter.value;
      const items=films.filter(f=>{
        const term=normalize(f.name+' '+f.year+' '+edition(f));
        const editionMatch=mode==='all'||mode===''||(mode==='criterion'&&f.criterion)||(mode==='steelbook'&&f.steelbook)||(mode==='standard'&&!f.criterion&&!f.steelbook);
        return term.includes(q)&&editionMatch;
      });
      grid.replaceChildren(...items.map(makeCard));
      if(!items.length)grid.append(node('p','fs2-empty','No matching films. Try another title, year or edition.'));
      if($('dialog-count'))$('dialog-count').textContent='SHOWING '+items.length+' OF '+films.length+' TITLES';
    }
    // Runs after the existing shelf's event handlers. No original code is replaced.
    browse.addEventListener('click',()=>{renderGrid();if(!collection.open)collection.showModal()});
    search.addEventListener('input',renderGrid);filter.addEventListener('change',renderGrid);
    // Legacy code may run on load or redraw the shelf. Restore only our scoped cards.
    const observer=new MutationObserver(()=>{
      if(collection.open&&grid.querySelector('.film-slot:not(.fs2-card)'))renderGrid();
    });
    observer.observe(grid,{childList:true});
    if(collection.open)renderGrid();
  }
  const ready=()=>setTimeout(init,0);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
