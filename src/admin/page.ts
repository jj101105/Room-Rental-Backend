export const adminPage = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#C68000" />
  <title>ChoulNow Admin</title>
  <style>
    :root{font-family:Inter,ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#202936;background:#f6f7f9;font-synthesis:none;--primary:#C68000;--primary-dark:#8c5a00;--ink:#202936;--muted:#75808f;--line:#e7e9ed;--white:#fff}
    *{box-sizing:border-box}body{margin:0;min-height:100vh}button,input{font:inherit}button{cursor:pointer}
    [hidden]{display:none!important}.login-screen{min-height:100vh;display:grid;place-items:center;padding:24px}.login-card{width:min(410px,100%);background:var(--white);border:1px solid var(--line);border-radius:16px;padding:32px;box-shadow:0 12px 36px #17202d0c}
    .brand{display:flex;align-items:center;gap:11px;font-size:19px;font-weight:800}.brand-mark{width:38px;height:38px;display:grid;place-items:center;border-radius:10px;background:var(--primary);color:white}
    .login-card h1{margin:30px 0 7px;font-size:26px}.muted{color:var(--muted)}.login-card p{margin:0 0 24px;font-size:14px}
    label{display:block;margin:16px 0 7px;font-size:13px;font-weight:700}input{width:100%;height:43px;padding:0 12px;border:1px solid #d5d9df;border-radius:8px;outline:none}input:focus{border-color:var(--primary);box-shadow:0 0 0 3px #c680001c}
    .button{border:0;border-radius:8px;background:var(--primary);color:white;font-weight:750;padding:11px 15px}.button:hover{background:var(--primary-dark)}.button:disabled{opacity:.55;cursor:not-allowed}.button.full{width:100%;margin-top:22px}
    .error{min-height:19px;margin-top:12px;color:#b42318;font-size:13px}.notice{padding:12px 14px;border:1px solid #f0dfbb;border-radius:9px;background:#fff9ed;color:#795411;font-size:13px;line-height:1.55}
    .layout{min-height:100vh;display:grid;grid-template-columns:235px minmax(0,1fr)}.sidebar{position:sticky;top:0;height:100vh;display:flex;flex-direction:column;padding:22px 15px;background:white;border-right:1px solid var(--line)}
    .nav{display:grid;gap:5px;margin-top:28px}.nav-button{display:flex;align-items:center;gap:11px;width:100%;min-height:42px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:#626e7e;text-align:left;font-size:14px;font-weight:650}.nav-button:hover,.nav-button.active{background:#fff5e3;color:var(--primary-dark)}.nav-icon{width:18px;text-align:center}
    .sidebar-user{margin-top:auto;padding-top:16px;border-top:1px solid var(--line)}.user-chip{display:flex;align-items:center;gap:10px}.avatar{flex:0 0 36px;width:36px;height:36px;display:grid;place-items:center;border-radius:50%;background:#fff1d2;color:var(--primary-dark);font-weight:800}.user-chip-text{min-width:0}.user-chip-text strong,.user-chip-text span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.user-chip-text strong{font-size:12px}.user-chip-text span{margin-top:3px;color:var(--muted);font-size:11px}
    .main{min-width:0}.topbar{height:68px;display:flex;align-items:center;justify-content:space-between;padding:0 26px;background:white;border-bottom:1px solid var(--line)}.page-title{font-size:18px;font-weight:800}.header-right{display:flex;align-items:center;gap:12px;color:#5f6b7a;font-size:13px}.header-logout{border:1px solid var(--line);border-radius:7px;background:white;padding:7px 10px;color:#475467}
    .content{max-width:1450px;margin:0 auto;padding:24px 26px 40px}.page-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:18px}.page-heading h1{margin:0;font-size:22px}.page-heading p{margin:5px 0 0;color:var(--muted);font-size:13px}
    .stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.card{background:white;border:1px solid var(--line);border-radius:11px;box-shadow:0 3px 12px #17202d05}.stat{padding:17px}.stat-label{display:flex;align-items:center;justify-content:space-between;color:#697586;font-size:13px}.stat-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:8px;background:#fff5e3;color:var(--primary-dark);font-size:17px}.stat-value{margin-top:14px;font-size:27px;font-weight:850}.stat-note{margin-top:4px;color:#98a1ad;font-size:11px}
    .section{margin-top:16px;overflow:hidden}.section-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 17px;border-bottom:1px solid var(--line)}.section-head h2{margin:0;font-size:15px}.toolbar{display:flex;align-items:center;gap:8px}.search{width:220px;height:36px}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;font-size:13px}th{padding:11px 16px;background:#fafbfc;color:#858f9e;text-align:left;font-size:10px;letter-spacing:.055em;text-transform:uppercase;white-space:nowrap}td{padding:12px 16px;border-top:1px solid #f0f1f3;white-space:nowrap}.empty{text-align:center;padding:26px 16px;color:var(--muted);white-space:normal}.role-badge,.status-badge{display:inline-flex;padding:4px 8px;border-radius:999px;background:#edf7ef;color:#287a3e;font-size:11px;font-weight:750}.status-badge.inactive{background:#fff0ee;color:#b42318}.action{border:0;background:transparent;color:var(--primary-dark);font-size:12px;font-weight:750}.action.danger{color:#b42318}.pagination{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-top:1px solid var(--line);color:var(--muted);font-size:12px}.page-actions{display:flex;gap:7px}.page-actions button{border:1px solid var(--line);border-radius:6px;background:white;padding:6px 10px;color:#475467}
    .modal-backdrop{position:fixed;inset:0;z-index:10;display:grid;place-items:center;padding:20px;background:#18223066}.modal{width:min(520px,100%);max-height:85vh;overflow:auto;background:white;border-radius:12px;padding:20px}.modal-head{display:flex;align-items:center;justify-content:space-between}.modal h2{margin:0;font-size:18px}.close{border:0;background:transparent;font-size:22px;color:var(--muted)}.detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:20px 0}.detail-item span{display:block;color:var(--muted);font-size:11px}.detail-item strong{display:block;margin-top:4px;font-size:13px;word-break:break-word}
    .toast{position:fixed;right:20px;bottom:20px;z-index:15;max-width:min(420px,calc(100vw - 40px));padding:12px 16px;border-radius:8px;background:#202936;color:white;font-size:13px;box-shadow:0 8px 24px #17202d25}.mobile-menu{display:none;border:0;background:transparent;font-size:19px}
    @media(max-width:1000px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:700px){.layout{grid-template-columns:1fr}.sidebar{position:fixed;z-index:8;left:-250px;width:235px;transition:left .15s ease}.sidebar.open{left:0;box-shadow:15px 0 35px #17202d22}.topbar{height:60px;padding:0 14px}.mobile-menu{display:inline-block}.header-email{display:none}.content{padding:17px 13px 28px}.stats{grid-template-columns:1fr 1fr;gap:9px}.stat{padding:13px}.stat-value{font-size:23px}.page-heading h1{font-size:19px}.search{width:min(48vw,190px)}.section-head{padding:13px}.section-head h2{font-size:14px}.table-wrap{max-width:calc(100vw - 28px)}}
    @media(max-width:390px){.stats{grid-template-columns:1fr}.detail-grid{grid-template-columns:1fr}}
  </style>
</head>
<body>
  <section id="login-screen" class="login-screen">
    <div class="login-card">
      <div class="brand"><span class="brand-mark">C</span>ChoulNow</div>
      <h1>Admin sign in</h1><p class="muted">Sign in with your administrator account.</p>
      <form id="login-form">
        <label for="email">Email address</label><input id="email" type="email" autocomplete="username" required />
        <label for="password">Password</label><input id="password" type="password" autocomplete="current-password" required />
        <button id="login-button" class="button full" type="submit">Sign in</button>
        <div id="login-error" class="error" role="alert"></div>
      </form>
    </div>
  </section>
  <section id="admin-layout" class="layout" hidden>
    <aside id="sidebar" class="sidebar">
      <div class="brand"><span class="brand-mark">C</span>ChoulNow</div>
      <nav class="nav" aria-label="Admin navigation">
        <button class="nav-button active" data-page="dashboard"><span class="nav-icon">▦</span>Dashboard</button>
        <button class="nav-button" data-page="listings"><span class="nav-icon">⌂</span>Room Listings</button>
        <button class="nav-button" data-page="users"><span class="nav-icon">♙</span>Users</button>
        <button id="sidebar-logout" class="nav-button"><span class="nav-icon">↪</span>Logout</button>
      </nav>
      <div class="sidebar-user"><div class="user-chip"><span id="admin-avatar" class="avatar">A</span><div class="user-chip-text"><strong id="admin-name">Administrator</strong><span id="admin-email"></span></div></div></div>
    </aside>
    <main class="main">
      <header class="topbar">
        <div style="display:flex;align-items:center;gap:9px"><button id="mobile-menu" class="mobile-menu" aria-label="Open menu">☰</button><div id="header-title" class="page-title">Dashboard</div></div>
        <div class="header-right"><span id="header-email" class="header-email"></span><button id="header-logout" class="header-logout">Logout</button></div>
      </header>
      <div class="content">
        <section id="dashboard-page">
          <div class="page-heading"><div><h1>Overview</h1><p>A quick summary of the ChoulNow platform.</p></div></div>
          <div id="stats" class="stats"><article class="card stat">Loading statistics...</article></div>
          <section class="card section">
            <div class="section-head"><h2>Recently submitted room listings</h2></div>
            <div class="notice" style="margin:15px">Room listings are not available in the current backend. This dashboard does not display sample listing data.</div>
          </section>
        </section>
        <section id="listings-page" hidden>
          <div class="page-heading"><div><h1>Room Listings</h1><p>Review and moderate user-submitted listings.</p></div></div>
          <section class="card section"><div class="notice" style="margin:16px"><strong>Listing management is unavailable.</strong><br />This backend does not currently have room listing models or admin listing APIs. Approval, rejection, and removal are not enabled to avoid showing or changing fabricated data.</div></section>
        </section>
        <section id="users-page" hidden>
          <div class="page-heading"><div><h1>Users</h1><p>Search registered accounts and manage user access.</p></div></div>
          <section class="card section">
            <div class="section-head"><h2>Registered users</h2><div class="toolbar"><input id="user-search" class="search" type="search" placeholder="Search name or email" aria-label="Search users" /></div></div>
            <div class="table-wrap"><table><thead><tr><th>User</th><th>Email</th><th>Phone</th><th>Status</th><th>Registered</th><th>Actions</th></tr></thead><tbody id="users-body"><tr><td class="empty" colspan="6">Loading users...</td></tr></tbody></table></div>
            <div class="pagination"><span id="user-count">Loading...</span><div class="page-actions"><button id="previous-page" type="button">Previous</button><button id="next-page" type="button">Next</button></div></div>
          </section>
        </section>
      </div>
    </main>
  </section>
  <div id="modal-root"></div><div id="toast" class="toast" role="status" hidden></div>
  <script>
    (function(){
      var token='';
      var currentPage=1;
      var totalPages=1;
      var searchTimer;
      var toastTimer;
      var apiBase='/api/v1';
      var authBase='/api/auth';
      var loginScreen=document.getElementById('login-screen');
      var adminLayout=document.getElementById('admin-layout');
      function escapeHtml(value){return String(value==null?'':value).replace(/[&<>"']/g,function(char){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char];});}
      function showToast(message){var toast=document.getElementById('toast');toast.textContent=message;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(function(){toast.hidden=true;},3500);}
      function logout(){token='';adminLayout.hidden=true;loginScreen.hidden=false;document.getElementById('password').value='';}
      async function request(path,options){
        options=options||{};
        var headers={'Content-Type':'application/json'};
        if(token)headers.Authorization='Bearer '+token;
        Object.keys(options.headers||{}).forEach(function(key){headers[key]=options.headers[key];});
        var response;
        try{response=await fetch(apiBase+path,{method:options.method||'GET',headers:headers,body:options.body});}
        catch(error){throw new Error('Could not reach the server. Please try again.');}
        var result=null;
        try{result=await response.json();}catch(error){}
        if(response.status===401){logout();throw new Error('Your session expired. Please sign in again.');}
        if(response.status===403)throw new Error('You do not have permission to perform this action.');
        if(!response.ok)throw new Error(result&&result.message?result.message:'Request failed ('+response.status+').');
        return result;
      }
      function setPage(name){
        ['dashboard','listings','users'].forEach(function(page){document.getElementById(page+'-page').hidden=page!==name;});
        document.querySelectorAll('.nav-button[data-page]').forEach(function(button){button.classList.toggle('active',button.getAttribute('data-page')===name);});
        document.getElementById('header-title').textContent=name==='dashboard'?'Dashboard':name==='listings'?'Room Listings':'Users';
        document.getElementById('sidebar').classList.remove('open');
        if(name==='users')loadUsers();
      }
      function renderStats(stats){
        var items=[
          {label:'Total Users',value:stats.totalUsers,icon:'♙',note:'Registered user accounts'},
          {label:'Total Room Listings',value:stats.totalRoomListings,icon:'⌂',note:'Unavailable until listing API exists'},
          {label:'Pending Listings',value:stats.pendingListings,icon:'◷',note:'Unavailable until listing API exists'},
          {label:'Approved Listings',value:stats.approvedListings,icon:'✓',note:'Unavailable until listing API exists'}
        ];
        document.getElementById('stats').innerHTML=items.map(function(item){
          return '<article class="card stat"><div class="stat-label"><span>'+item.label+'</span><span class="stat-icon">'+item.icon+'</span></div><div class="stat-value">'+(item.value==null?'—':escapeHtml(item.value))+'</div><div class="stat-note">'+item.note+'</div></article>';
        }).join('');
      }
      function formatDate(value){var date=new Date(value);return Number.isNaN(date.getTime())?'—':date.toLocaleDateString();}
      async function loadUsers(){
        var body=document.getElementById('users-body');
        body.innerHTML='<tr><td class="empty" colspan="6">Loading users...</td></tr>';
        try{
          var search=document.getElementById('user-search').value.trim();
          var result=await request('/admin/users?page='+currentPage+'&limit=10&search='+encodeURIComponent(search));
          totalPages=Math.max(1,Math.ceil(result.total/result.limit));
          document.getElementById('user-count').textContent=result.total+' user'+(result.total===1?'':'s')+' · page '+result.page+' of '+totalPages;
          document.getElementById('previous-page').disabled=currentPage<=1;
          document.getElementById('next-page').disabled=currentPage>=totalPages;
          if(!result.data.length){body.innerHTML='<tr><td class="empty" colspan="6">No users found.</td></tr>';return;}
          body.innerHTML=result.data.map(function(user){
            var name=[user.firstName,user.lastName].filter(Boolean).join(' ')||'Unnamed user';
            var status=user.isActive?'Active':'Suspended';
            var action=user.isActive?'<button class="action danger" data-action="suspend" data-id="'+escapeHtml(user.id)+'" data-name="'+escapeHtml(name)+'">Suspend</button>':'<button class="action" data-action="activate" data-id="'+escapeHtml(user.id)+'">Activate</button>';
            return '<tr><td><span class="avatar" style="display:inline-grid;vertical-align:middle;margin-right:8px">'+escapeHtml(name.charAt(0).toUpperCase())+'</span>'+escapeHtml(name)+'</td><td>'+escapeHtml(user.email)+'</td><td>Not provided</td><td><span class="status-badge '+(user.isActive?'':'inactive')+'">'+status+'</span></td><td>'+escapeHtml(formatDate(user.createdAt))+'</td><td><button class="action" data-action="view" data-id="'+escapeHtml(user.id)+'">View</button> '+action+'</td></tr>';
          }).join('');
        }catch(error){
          body.innerHTML='<tr><td class="empty" colspan="6">'+escapeHtml(error.message)+'</td></tr>';
          document.getElementById('user-count').textContent='Users unavailable';
        }
      }
      async function showUser(id){
        try{
          var user=await request('/admin/users/'+encodeURIComponent(id));
          var name=[user.firstName,user.lastName].filter(Boolean).join(' ')||'Unnamed user';
          document.getElementById('modal-root').innerHTML='<div class="modal-backdrop" id="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><div class="modal-head"><h2 id="detail-title">User details</h2><button class="close" id="close-modal" aria-label="Close">&times;</button></div><div class="detail-grid"><div class="detail-item"><span>Full name</span><strong>'+escapeHtml(name)+'</strong></div><div class="detail-item"><span>Role</span><strong>'+escapeHtml(user.role)+'</strong></div><div class="detail-item"><span>Email</span><strong>'+escapeHtml(user.email)+'</strong></div><div class="detail-item"><span>Phone</span><strong>Not provided by backend</strong></div><div class="detail-item"><span>Account status</span><strong>'+(user.isActive?'Active':'Suspended')+'</strong></div><div class="detail-item"><span>Registered</span><strong>'+escapeHtml(formatDate(user.createdAt))+'</strong></div></div><div class="notice">Room listings for this user cannot be shown because the backend has no room listing API.</div></section></div>';
          document.getElementById('close-modal').addEventListener('click',function(){document.getElementById('modal-root').innerHTML='';});
          document.getElementById('modal-backdrop').addEventListener('click',function(event){if(event.target.id==='modal-backdrop')document.getElementById('modal-root').innerHTML='';});
        }catch(error){showToast(error.message);}
      }
      async function changeStatus(id,name,isActive){
        if(!isActive&&!window.confirm('Suspend '+name+'? This account will no longer be able to sign in.'))return;
        try{
          await request('/admin/users/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:JSON.stringify({isActive:isActive})});
          showToast(isActive?'User account activated.':'User account suspended.');
          await loadUsers();
        }catch(error){showToast(error.message);}
      }
      document.getElementById('login-form').addEventListener('submit',async function(event){
        event.preventDefault();
        var button=document.getElementById('login-button');
        var errorNode=document.getElementById('login-error');
        button.disabled=true;button.textContent='Signing in...';errorNode.textContent='';
        try{
          var response=await fetch(authBase+'/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:document.getElementById('email').value.trim(),password:document.getElementById('password').value})});
          var body=await response.json();
          if(!response.ok)throw new Error(body.message||'Sign in failed.');
          if(!body.user||body.user.role!=='ADMIN')throw new Error('This account does not have administrator access.');
          token=body.accessToken;
          var meResponse=await fetch(authBase+'/me',{headers:{Authorization:'Bearer '+token}});
          var me=await meResponse.json();
          if(!meResponse.ok)throw new Error(me.message||'Could not verify administrator account.');
          if(me.role!=='ADMIN'){logout();throw new Error('This account does not have administrator access.');}
          var name=[me.firstName,me.lastName].filter(Boolean).join(' ')||'Administrator';
          document.getElementById('admin-name').textContent=name;
          document.getElementById('admin-email').textContent=me.email;
          document.getElementById('header-email').textContent=me.email;
          document.getElementById('admin-avatar').textContent=name.charAt(0).toUpperCase();
          loginScreen.hidden=true;adminLayout.hidden=false;setPage('dashboard');
          try{renderStats(await request('/admin/dashboard/stats'));}catch(statsError){document.getElementById('stats').innerHTML='<article class="card stat">'+escapeHtml(statsError.message)+'</article>';}
        }catch(error){token='';errorNode.textContent=error.message||'Sign in failed.';}
        finally{button.disabled=false;button.textContent='Sign in';}
      });
      document.querySelectorAll('.nav-button[data-page]').forEach(function(button){button.addEventListener('click',function(){setPage(button.getAttribute('data-page'));});});
      document.getElementById('sidebar-logout').addEventListener('click',logout);
      document.getElementById('header-logout').addEventListener('click',logout);
      document.getElementById('mobile-menu').addEventListener('click',function(){document.getElementById('sidebar').classList.toggle('open');});
      document.getElementById('user-search').addEventListener('input',function(){clearTimeout(searchTimer);currentPage=1;searchTimer=setTimeout(loadUsers,250);});
      document.getElementById('previous-page').addEventListener('click',function(){if(currentPage>1){currentPage--;loadUsers();}});
      document.getElementById('next-page').addEventListener('click',function(){if(currentPage<totalPages){currentPage++;loadUsers();}});
      document.getElementById('users-body').addEventListener('click',function(event){
        var button=event.target.closest('button[data-action]');
        if(!button)return;
        var action=button.getAttribute('data-action');
        if(action==='view')showUser(button.getAttribute('data-id'));
        if(action==='suspend')changeStatus(button.getAttribute('data-id'),button.getAttribute('data-name'),false);
        if(action==='activate')changeStatus(button.getAttribute('data-id'),'this user',true);
      });
    })();
  </script>
</body>
</html>`;