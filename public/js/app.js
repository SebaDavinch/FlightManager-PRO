(function(){
  const companyNameInput = document.getElementById('companyName');
  const createCompanyBtn = document.getElementById('createCompany');
  const worldNameInput = document.getElementById('worldName');
  const createWorldBtn = document.getElementById('createWorld');
  const worldList = document.getElementById('worldList');
  const lobby = document.getElementById('lobby');
  const game = document.getElementById('game');
  const gameTitle = document.getElementById('gameTitle');
  const companyInfo = document.getElementById('companyInfo');
  const backLobby = document.getElementById('backLobby');

  let state = {
    company: null,
    worlds: []
  };

  function saveState(){
    localStorage.setItem('fm_state_v1', JSON.stringify(state));
  }
  function loadState(){
    const raw = localStorage.getItem('fm_state_v1');
    if(raw) state = JSON.parse(raw);
  }

  function renderWorlds(){
    worldList.innerHTML = '';
    state.worlds.forEach((w, idx) => {
      const li = document.createElement('li');
      li.textContent = w.name + ' — ' + (w.players || 1) + ' игрок(ов)';
      const enter = document.createElement('button');
      enter.textContent = 'Войти';
      enter.onclick = () => startWorld(idx);
      li.appendChild(enter);
      worldList.appendChild(li);
    });
  }

  function startWorld(idx){
    const w = state.worlds[idx];
    if(!state.company){
      alert('Сначала создайте компанию');
      return;
    }
    lobby.classList.add('hidden');
    game.classList.remove('hidden');
    gameTitle.textContent = `Мир: ${w.name}`;
    companyInfo.textContent = `Компания: ${state.company.name}`;
  }

  function backToLobby(){
    game.classList.add('hidden');
    lobby.classList.remove('hidden');
  }

  createCompanyBtn.addEventListener('click', ()=>{
    const name = companyNameInput.value.trim();
    if(!name) return alert('Введите название компании');
    state.company = { name };
    saveState();
    alert('Компания создана: ' + name);
  });

  createWorldBtn.addEventListener('click', ()=>{
    const name = worldNameInput.value.trim();
    if(!name) return alert('Введите название мира');
    state.worlds.push({ name, created: Date.now(), players: 1 });
    saveState();
    renderWorlds();
    worldNameInput.value = '';
  });

  backLobby.addEventListener('click', backToLobby);

  // init
  loadState();
  renderWorlds();
})();
