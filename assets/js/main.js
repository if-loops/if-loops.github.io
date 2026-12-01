(function(){
  document.querySelectorAll('.pub-row[tabindex]').forEach(function(row){
    function toggle(){
      var open = row.classList.toggle('expanded');
      row.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    row.setAttribute('aria-expanded', 'false');
    row.addEventListener('click', function(e){
      if (e.target.closest('a')) return;
      toggle();
    });
    row.addEventListener('keydown', function(e){
      if (e.target.closest('a')) return;
      if (e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        toggle();
      }
    });
  });

  document.querySelectorAll('.tl-card[tabindex]').forEach(function(card){
    var entry = card.closest('.tl-entry');
    function toggle(){
      var open = entry.classList.toggle('expanded');
      card.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    card.setAttribute('aria-expanded', 'false');
    card.addEventListener('click', function(e){
      if (e.target.closest('a')) return;
      toggle();
    });
    card.addEventListener('keydown', function(e){
      if (e.target.closest('a')) return;
      if (e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        toggle();
      }
    });
  });

  // equal height for closed paper cards, so the two rows stay aligned until one is opened
  var pubList = document.querySelector('.pub-list');
  function equalizePapers(){
    if (!pubList) return;
    var max = 0;
    pubList.style.removeProperty('--pub-h');
    pubList.querySelectorAll('.pub-row[tabindex]:not(.expanded)').forEach(function(row){
      max = Math.max(max, row.offsetHeight);
    });
    if (max) pubList.style.setProperty('--pub-h', max + 'px');
  }
  equalizePapers();
  window.addEventListener('resize', equalizePapers);
  if (document.fonts) document.fonts.ready.then(equalizePapers);
})();
