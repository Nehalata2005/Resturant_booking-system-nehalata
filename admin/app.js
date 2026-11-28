const API_BASE =
  window.location.port === '5001' ? '' : 'http://localhost:5001';

const loginScreen = document.getElementById('login-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');
const refreshBtn = document.getElementById('refresh-btn');

let currentAdmin = null;

const todayStr = new Date().toISOString().slice(0, 10);
document.getElementById('floor-date').value = todayStr;

// Check saved session
const savedAdmin = localStorage.getItem('nehurest_admin');
if (savedAdmin) {
  try {
    currentAdmin = JSON.parse(savedAdmin);
    showDashboard();
  } catch {
    localStorage.removeItem('nehurest_admin');
  }
}

document.querySelectorAll('.quick-fill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById('admin-id').value = btn.dataset.id;
    document.getElementById('admin-pass').value = btn.dataset.pass;
  });
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.classList.add('hidden');
  const id = document.getElementById('admin-id').value.trim();
  const password = document.getElementById('admin-pass').value;

  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, password, role: 'admin' }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      loginError.textContent = data.message || 'Invalid credentials';
      loginError.classList.remove('hidden');
      return;
    }
    currentAdmin = data.user;
    localStorage.setItem('nehurest_admin', JSON.stringify(data.user));
    showDashboard();
  } catch (err) {
    loginError.textContent = 'Cannot reach backend server on port 5001';
    loginError.classList.remove('hidden');
  }
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('nehurest_admin');
  dashboardScreen.classList.add('hidden');
  loginScreen.classList.remove('hidden');
});

function showDashboard() {
  loginScreen.classList.add('hidden');
  dashboardScreen.classList.remove('hidden');

  const scopedRestId = currentAdmin?.restaurantId || 'all';
  document.getElementById('admin-user-label').textContent = `${
    currentAdmin?.id || 'admin'
  } (${currentAdmin?.restaurantName || 'All Restaurants'})`;

  const filterRest = document.getElementById('filter-restaurant');
  const floorRest = document.getElementById('floor-restaurant');
  const newTableRest = document.getElementById('new-t-rest');

  if (scopedRestId !== 'all') {
    filterRest.value = scopedRestId;
    filterRest.disabled = true;
    floorRest.value = scopedRestId;
    floorRest.disabled = true;
    newTableRest.value = scopedRestId;
    newTableRest.disabled = true;
  } else {
    filterRest.disabled = false;
    floorRest.disabled = false;
    newTableRest.disabled = false;
  }

  loadAllData();
}

// Navigation Tabs
const navBtns = document.querySelectorAll('.nav-btn');
const tabPanels = document.querySelectorAll('.tab-panel');
const pageTitle = document.getElementById('page-title');

const TAB_TITLES = {
  bookings: 'Reservations',
  floor: 'Live Seating Map',
  tables: 'Manage Tables',
};

navBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    navBtns.forEach((b) => b.classList.remove('active'));
    tabPanels.forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${tab}`).classList.add('active');
    pageTitle.textContent = TAB_TITLES[tab] || 'Dashboard';
    if (tab === 'floor') loadFloorMap();
  });
});

refreshBtn.addEventListener('click', loadAllData);
document.getElementById('filter-restaurant').addEventListener('change', loadBookings);
document.getElementById('filter-date').addEventListener('change', loadBookings);
document.getElementById('filter-status').addEventListener('change', loadBookings);
document.getElementById('clear-filters-btn').addEventListener('click', () => {
  document.getElementById('filter-restaurant').value = 'all';
  document.getElementById('filter-date').value = '';
  document.getElementById('filter-status').value = 'all';
  loadBookings();
});

document.getElementById('floor-restaurant').addEventListener('change', loadFloorMap);
document.getElementById('floor-date').addEventListener('change', loadFloorMap);
document.getElementById('floor-slot').addEventListener('change', loadFloorMap);

async function loadAllData() {
  await Promise.all([loadStats(), loadBookings(), loadTables(), loadFloorMap()]);
}

async function loadStats() {
  try {
    const restId = currentAdmin?.restaurantId || 'all';
    const res = await fetch(`${API_BASE}/api/stats?restaurantId=${encodeURIComponent(restId)}`);
    const data = await res.json();
    if (data.success) {
      document.getElementById('stat-tables').textContent = data.stats.totalTables;
      document.getElementById('stat-today').textContent = data.stats.todayBookings;
      document.getElementById('stat-confirmed').textContent = data.stats.confirmedBookings;
      document.getElementById('stat-seated').textContent = data.stats.seatedBookings;
    }
  } catch (e) {
    console.error(e);
  }
}

async function loadBookings() {
  const restaurantId = document.getElementById('filter-restaurant').value;
  const date = document.getElementById('filter-date').value;
  const status = document.getElementById('filter-status').value;
  const params = new URLSearchParams();
  if (restaurantId && restaurantId !== 'all') params.append('restaurantId', restaurantId);
  if (date) params.append('date', date);
  if (status && status !== 'all') params.append('status', status);

  const tbody = document.getElementById('bookings-tbody');
  try {
    const res = await fetch(`${API_BASE}/api/bookings?${params.toString()}`);
    const data = await res.json();
    const list = data.bookings || [];
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">No reservations found.</td></tr>';
      return;
    }
    tbody.innerHTML = list
      .map(
        (b) => `
      <tr>
        <td><strong>${b.bookingCode}</strong><br><span class="muted" style="font-size:11px;">${b.restaurantName || ''}</span></td>
        <td>
          <div>${b.customerName}</div>
          <div class="muted" style="font-size:12px;">${b.customerEmail} • ${b.customerPhone}</div>
        </td>
        <td><strong>${b.tableNumber}</strong> <span class="muted">(${b.zone})</span></td>
        <td>${b.date} <br><span class="muted">${b.timeSlot}</span></td>
        <td>${b.guests} guests</td>
        <td><span class="badge badge-${b.status}">${b.status}</span></td>
        <td>
          <div class="action-row">
            ${b.status === 'confirmed' ? `<button class="btn btn-green btn-sm" onclick="updateBooking('${b._id}', 'seated')">Seat</button>` : ''}
            ${b.status === 'seated' ? `<button class="btn btn-blue btn-sm" onclick="updateBooking('${b._id}', 'completed')">Complete</button>` : ''}
            ${b.status !== 'cancelled' && b.status !== 'completed' ? `<button class="btn btn-red btn-sm" onclick="updateBooking('${b._id}', 'cancelled')">Cancel</button>` : ''}
            <button class="btn btn-ghost btn-sm" onclick="deleteBooking('${b._id}')">Delete</button>
          </div>
        </td>
      </tr>
    `
      )
      .join('');
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Failed to load bookings.</td></tr>';
  }
}

window.updateBooking = async (id, status) => {
  await fetch(`${API_BASE}/api/bookings/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  loadAllData();
};

window.deleteBooking = async (id) => {
  if (!confirm('Delete this booking permanently?')) return;
  await fetch(`${API_BASE}/api/bookings/${id}`, { method: 'DELETE' });
  loadAllData();
};

async function loadFloorMap() {
  const restaurantId = document.getElementById('floor-restaurant').value;
  const date = document.getElementById('floor-date').value || todayStr;
  const timeSlot = document.getElementById('floor-slot').value;
  const container = document.getElementById('floor-zones-container');

  try {
    const res = await fetch(
      `${API_BASE}/api/tables?restaurantId=${encodeURIComponent(restaurantId)}&date=${encodeURIComponent(date)}&timeSlot=${encodeURIComponent(timeSlot)}`
    );
    const data = await res.json();
    const tables = data.tables || [];
    const zones = [...new Set(tables.map((t) => t.zone))];

    container.innerHTML = zones
      .map((zone) => {
        const zoneTables = tables.filter((t) => t.zone === zone);
        return `
        <div class="zone-box">
          <h3>${zone} (${zoneTables.length} tables)</h3>
          <div class="zone-tables">
            ${zoneTables
              .map((t) => {
                const stateClass =
                  t.status === 'maintenance' ? 'maintenance' : t.isBooked ? 'booked' : 'available';
                return `
                <div class="floor-tile ${stateClass}">
                  <div class="floor-tile-top">
                    <span>${t.tableNumber}</span>
                    <span>${t.capacity}p</span>
                  </div>
                  <div class="floor-tile-meta">${t.name}</div>
                  ${
                    t.isBooked && t.activeBooking
                      ? `<div class="floor-tile-guest">${t.activeBooking.customerName} (${t.activeBooking.status})</div>`
                      : `<div class="floor-tile-meta" style="margin-top:6px;">${
                          t.status === 'maintenance' ? 'Maintenance' : 'Available'
                        }</div>`
                  }
                </div>
              `;
              })
              .join('')}
          </div>
        </div>
      `;
      })
      .join('');
  } catch (e) {
    container.innerHTML = '<p class="muted">Failed to load floor map.</p>';
  }
}

async function loadTables() {
  const tbody = document.getElementById('tables-tbody');
  try {
    const restId = currentAdmin?.restaurantId || 'all';
    const res = await fetch(`${API_BASE}/api/tables?restaurantId=${encodeURIComponent(restId)}`);
    const data = await res.json();
    const tables = data.tables || [];
    tbody.innerHTML = tables
      .map(
        (t) => `
      <tr>
        <td><strong>${t.tableNumber}</strong><br><span class="muted" style="font-size:11px;">${t.restaurantName || ''}</span></td>
        <td>${t.name}</td>
        <td>${t.zone}</td>
        <td>${t.capacity} seats</td>
        <td style="text-transform:capitalize;">${t.shape}</td>
        <td><span class="badge badge-${t.status}">${t.status}</span></td>
        <td>
          <div class="action-row">
            <button class="btn btn-outline btn-sm" onclick="toggleTableStatus('${t._id}', '${
          t.status === 'available' ? 'maintenance' : 'available'
        }')">
              ${t.status === 'available' ? 'Set Maintenance' : 'Set Available'}
            </button>
            <button class="btn btn-red btn-sm" onclick="deleteTable('${t._id}')">Remove</button>
          </div>
        </td>
      </tr>
    `
      )
      .join('');
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Failed to load tables.</td></tr>';
  }
}

window.toggleTableStatus = async (id, status) => {
  await fetch(`${API_BASE}/api/tables/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  loadAllData();
};

window.deleteTable = async (id) => {
  if (!confirm('Remove this table?')) return;
  await fetch(`${API_BASE}/api/tables/${id}`, { method: 'DELETE' });
  loadAllData();
};

document.getElementById('add-table-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    restaurantId: document.getElementById('new-t-rest').value,
    tableNumber: document.getElementById('new-t-num').value.trim(),
    name: document.getElementById('new-t-name').value.trim(),
    zone: document.getElementById('new-t-zone').value.trim(),
    capacity: Number(document.getElementById('new-t-cap').value),
    shape: document.getElementById('new-t-shape').value,
    position: { x: 50, y: 50 },
    features: ['Standard'],
  };

  const res = await fetch(`${API_BASE}/api/tables`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!data.success) {
    alert(data.message || 'Could not add table');
    return;
  }
  e.target.reset();
  loadAllData();
});
