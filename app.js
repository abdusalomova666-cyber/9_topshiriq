import PropChain from './blockchain.js';

const chain = new PropChain();

// UI Elements
const overlay = document.getElementById('overlay');
const overlayHash = document.getElementById('overlayHash');

// ===== INIT =====
async function init() {
    await chain.init();
    renderAll();
    lucide.createIcons();
}

function showOverlay() { overlay.classList.add('show'); }
function hideOverlay() { overlay.classList.remove('show'); }

function showToast(msg, icon = '✅') {
    const t = document.getElementById('toast');
    document.getElementById('toastMsg').textContent = msg;
    document.getElementById('toastIcon').textContent = icon;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3500);
}

// ===== REGISTER PROPERTY =====
window.registerProperty = async function () {
    const type    = document.getElementById('propType').value;
    const address = document.getElementById('propAddress').value.trim();
    const owner   = document.getElementById('propOwner').value.trim();
    const area    = document.getElementById('propArea').value;
    const price   = document.getElementById('propPrice').value;
    const desc    = document.getElementById('propDesc').value.trim();

    if (!address || !owner || !area || !price) {
        showToast("Barcha maydonlarni to'ldiring!", '⚠️');
        return;
    }

    const propertyId = `PROP-${Date.now().toString().slice(-7)}`;
    showOverlay();
    overlayHash.textContent = 'Mining jarayoni boshlandi...';

    const block = await chain.registerProperty(propertyId, type, address, owner, parseFloat(area), parseFloat(price), desc);
    overlayHash.textContent = `Hash: ${block.hash}`;

    await delay(400);
    hideOverlay();

    // Clear form
    ['propAddress','propOwner','propArea','propPrice','propDesc'].forEach(id => document.getElementById(id).value = '');

    renderAll();
    showToast(`Mulk ro'yxatga olindi! ID: ${propertyId}`, '🏠');
    window.showTab('properties');
};

// ===== OPEN TRANSFER MODAL =====
window.openTransferModal = function (propId, currentOwner) {
    document.getElementById('transferPropId').value = propId;
    document.getElementById('transferFrom').value = currentOwner;
    document.getElementById('transferTo').value = '';
    document.getElementById('transferPrice').value = '';
    document.getElementById('transferRemarks').value = '';
    document.getElementById('transferModal').classList.add('open');
    lucide.createIcons();
};

// ===== EXECUTE TRANSFER =====
window.executeTransfer = async function () {
    const propId  = document.getElementById('transferPropId').value;
    const from    = document.getElementById('transferFrom').value;
    const to      = document.getElementById('transferTo').value.trim();
    const price   = document.getElementById('transferPrice').value;
    const remarks = document.getElementById('transferRemarks').value.trim();

    if (!to || !price) {
        showToast("Yangi ega va narxni kiriting!", '⚠️');
        return;
    }

    document.getElementById('transferModal').classList.remove('open');
    showOverlay();
    overlayHash.textContent = 'Egalik o\'tkazilmoqda...';

    const block = await chain.transferOwnership(propId, from, to, parseFloat(price), remarks || 'Shartnoma asosida o\'tkazildi');
    overlayHash.textContent = `Hash: ${block.hash}`;

    await delay(400);
    hideOverlay();
    renderAll();
    showToast(`Mulk ${to} ga muvaffaqiyatli o'tkazildi!`, '🔑');
};

// ===== OPEN DOCUMENT MODAL =====
window.openDocModal = function (propId) {
    document.getElementById('docPropId').value = propId;
    document.getElementById('docName').value = '';
    document.getElementById('docUploader').value = '';
    document.getElementById('docModal').classList.add('open');
    lucide.createIcons();
};

// ===== EXECUTE ADD DOCUMENT =====
window.executeAddDoc = async function () {
    const propId   = document.getElementById('docPropId').value;
    const docName  = document.getElementById('docName').value.trim();
    const uploader = document.getElementById('docUploader').value.trim();
    const fileEl   = document.getElementById('docFile');

    if (!docName || !uploader) {
        showToast("Hujjat nomi va muallif kiritilishi shart!", '⚠️');
        return;
    }

    let docHash;
    if (fileEl.files.length > 0) {
        const buf = await fileEl.files[0].arrayBuffer();
        const hashBuf = await crypto.subtle.digest('SHA-256', buf);
        docHash = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2,'0')).join('');
    } else {
        // Generate hash from name + timestamp if no file
        const enc = new TextEncoder().encode(docName + Date.now());
        const hashBuf = await crypto.subtle.digest('SHA-256', enc);
        docHash = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2,'0')).join('');
    }

    document.getElementById('docModal').classList.remove('open');
    showOverlay();
    overlayHash.textContent = `Hujjat hash: ${docHash.slice(0,32)}...`;

    const block = await chain.addDocument(propId, docName, docHash, uploader);
    overlayHash.textContent = `Block Hash: ${block.hash}`;

    await delay(400);
    hideOverlay();
    renderAll();
    showToast(`"${docName}" hujjati blockchain-ga saqlandi!`, '📄');
};

// ===== OPEN ACCESS MODAL =====
window.openAccessModal = function (propId) {
    document.getElementById('accessPropId').value = propId;
    const ctrl = chain.accessControl[propId] || { publicAccess: true, allowedUsers: [] };
    document.getElementById('accessPublic').checked = ctrl.publicAccess;
    document.getElementById('allowedUsers').value = ctrl.allowedUsers.join(', ');
    document.getElementById('accessModal').classList.add('open');
    lucide.createIcons();
};

// ===== SAVE ACCESS =====
window.saveAccess = function () {
    const propId = document.getElementById('accessPropId').value;
    const isPublic = document.getElementById('accessPublic').checked;
    const usersRaw = document.getElementById('allowedUsers').value;
    const users = usersRaw.split(',').map(u => u.trim()).filter(u => u.length > 0);
    chain.setAccess(propId, isPublic, users);
    document.getElementById('accessModal').classList.remove('open');
    renderAll();
    showToast('Kirish nazorati yangilandi!', '🔒');
};

// ===== LOAD HISTORY =====
window.loadHistory = function () {
    const propId = document.getElementById('historyPropId').value.trim();
    if (!propId) { showToast('Mulk ID-sini kiriting!', '⚠️'); return; }

    const owner = chain.getCurrentOwner(propId);
    const ownerDiv = document.getElementById('historyCurrentOwner');
    if (owner) {
        document.getElementById('historyOwnerName').textContent = owner;
        ownerDiv.style.display = 'block';
    } else {
        ownerDiv.style.display = 'none';
        showToast('Bunday ID bilan mulk topilmadi!', '❌');
        return;
    }

    renderTimeline(propId);
};

// ===== VERIFY PROPERTY =====
window.verifyProperty = function () {
    const propId  = document.getElementById('verifyPropId').value.trim();
    const person  = document.getElementById('verifyOwnerName').value.trim();
    const res     = document.getElementById('verifyResult');

    if (!propId) { showToast('Mulk ID-sini kiriting!', '⚠️'); return; }

    const history = chain.getPropertyHistory(propId);
    const isChainValid = chain.validate();
    const currentOwner = chain.getCurrentOwner(propId);

    res.style.display = 'block';

    if (history.length === 0) {
        res.className = 'verify-result invalid';
        res.innerHTML = '<strong>❌ TOPILMADI</strong><br>Bunday ID bilan mulk blockchain-da mavjud emas.';
        return;
    }

    if (!isChainValid) {
        res.className = 'verify-result invalid';
        res.innerHTML = '<strong>⚠️ XAVF!</strong><br>Blockchain yaxlitligi buzilgan. Ma\'lumotlar o\'zgartirilgan bo\'lishi mumkin!';
        return;
    }

    if (person) {
        const isOwner = currentOwner && currentOwner.toLowerCase() === person.toLowerCase();
        if (isOwner) {
            res.className = 'verify-result valid';
            res.innerHTML = `<strong>✅ TASDIQLANDI</strong><br>"${person}" ushbu mulkning qonuniy egasi hisoblanadi. Blockchain ma'lumotlari buzilmagan.`;
        } else {
            res.className = 'verify-result invalid';
            res.innerHTML = `<strong>❌ TASDIQLANMADI</strong><br>"${person}" bu mulkning egasi emas. Hozirgi qonuniy ega: <strong>${currentOwner}</strong>`;
        }
    } else {
        res.className = 'verify-result valid';
        res.innerHTML = `<strong>✅ MULK TASDIQLANDI</strong><br>ID: <strong>${propId}</strong><br>Hozirgi Ega: <strong>${currentOwner}</strong><br>Tarix yelementlari: ${history.length} ta blok. Zanjir yaxlit.`;
    }
};

// ===== AUDIT CHAIN =====
window.auditChain = function () {
    const res = document.getElementById('verifyResult');
    res.style.display = 'block';
    const isValid = chain.validate();
    if (isValid) {
        res.className = 'verify-result valid';
        res.innerHTML = `<strong>✅ AUDIT MUVAFFAQIYATLI</strong><br>Barcha ${chain.chain.length} blok tekshirildi. Hashlar mos kelmoqda. Ma'lumotlar manipulatsiya qilinmagan.`;
        showToast('Blockchain yaxlit holatda!', '🛡️');
    } else {
        res.className = 'verify-result invalid';
        res.innerHTML = '<strong>⚠️ MUAMMO ANIQLANDI</strong><br>Blockchain zanjirida nomuvofiqlik bor. Ba\'zi ma\'lumotlar o\'zgartirilgan!';
        showToast('Blockchain yaxlitligi buzilgan!', '🚨');
    }
};

// ===== RENDER ALL =====
function renderAll() {
    renderPropertyGrid();
    updateStats();
    lucide.createIcons();
}

// ===== RENDER PROPERTY GRID =====
function renderPropertyGrid() {
    const grid = document.getElementById('propertyGrid');
    const props = chain.getAllProperties();
    const keys = Object.keys(props);

    if (keys.length === 0) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
            <i data-lucide="building-2"></i>
            <h3>Hali mulklar yo'q</h3>
            <p>"Ro'yxat" bo'limida birinchi mulkni kiriting.</p>
        </div>`;
        lucide.createIcons();
        return;
    }

    grid.innerHTML = '';
    keys.forEach(pid => {
        const p = props[pid];
        const typeEmojis = { UY:'🏠', KVARTIRA:'🏢', YER:'🌾', OFIS:'🏛️', OMBOR:'🏭' };
        const currentOwner = chain.getCurrentOwner(pid);
        const history = chain.getPropertyHistory(pid);
        const docs = history.filter(b => b.data.eventType === 'DOCUMENT_ADDED');
        const access = chain.accessControl[pid];

        const card = document.createElement('div');
        card.className = 'property-card';
        card.innerHTML = `
            <div class="prop-header">
                <div class="prop-type-badge">${typeEmojis[p.propertyType] || '🏠'} ${p.propertyType}</div>
                <div class="prop-id">${pid}</div>
                <div class="prop-address">${p.address}</div>
                <div class="prop-owner">Ega: <span>${currentOwner || p.owner}</span></div>
            </div>
            <div class="prop-body">
                <div class="prop-stats">
                    <div class="prop-stat-box">
                        <div class="prop-stat-val">${(p.area || 0).toLocaleString()} m²</div>
                        <div class="prop-stat-lbl">Maydon</div>
                    </div>
                    <div class="prop-stat-box">
                        <div class="prop-stat-val">$${Number(p.price || 0).toLocaleString()}</div>
                        <div class="prop-stat-lbl">Bahosi</div>
                    </div>
                    <div class="prop-stat-box">
                        <div class="prop-stat-val">${history.length}</div>
                        <div class="prop-stat-lbl">Tarix Yozuvlari</div>
                    </div>
                    <div class="prop-stat-box">
                        <div class="prop-stat-val">${docs.length}</div>
                        <div class="prop-stat-lbl">Hujjatlar</div>
                    </div>
                </div>
            </div>
            <div class="prop-footer">
                <button class="btn btn-secondary btn-sm" onclick="openTransferModal('${pid}','${currentOwner || p.owner}')">
                    <i data-lucide="arrow-right-left"></i> O'tkazish
                </button>
                <button class="btn btn-secondary btn-sm" onclick="openDocModal('${pid}')">
                    <i data-lucide="file-plus"></i> Hujjat
                </button>
                <button class="btn btn-secondary btn-sm" onclick="openAccessModal('${pid}')">
                    <i data-lucide="shield"></i> Kirish
                </button>
                <button class="btn btn-secondary btn-sm" onclick="goHistory('${pid}')">
                    <i data-lucide="history"></i> Tarix
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

window.goHistory = function(propId) {
    document.getElementById('historyPropId').value = propId;
    window.showTab('history');
    window.loadHistory();
};

// ===== RENDER TIMELINE =====
function renderTimeline(propId) {
    const wrap = document.getElementById('historyTimeline');
    const history = chain.getPropertyHistory(propId);

    if (history.length === 0) {
        wrap.innerHTML = '<p style="color:var(--text-gray)">Tarix topilmadi.</p>';
        return;
    }

    wrap.innerHTML = '';
    [...history].reverse().forEach(block => {
        const entry = document.createElement('div');
        entry.className = 'timeline-entry';

        const et = block.data.eventType;
        let dotClass = 'dot-default';
        let badgeClass = 'badge-audit';
        let detail = '';

        if (et === 'PROPERTY_REGISTERED') {
            dotClass = 'dot-register'; badgeClass = 'badge-register';
            detail = `<strong>Tur:</strong> ${block.data.propertyType} | <strong>Manzil:</strong> ${block.data.address}<br>
                      <strong>Ega:</strong> ${block.data.owner} | <strong>Maydon:</strong> ${block.data.area} m² | <strong>Narx:</strong> $${Number(block.data.price).toLocaleString()}
                      ${block.data.description ? `<br><strong>Tavsif:</strong> ${block.data.description}` : ''}`;
        } else if (et === 'OWNERSHIP_TRANSFER') {
            dotClass = 'dot-transfer'; badgeClass = 'badge-transfer';
            detail = `<strong>Kim dan:</strong> ${block.data.fromOwner}<br>
                      <strong>Kim ga:</strong> ${block.data.toOwner}<br>
                      <strong>Sotish narxi:</strong> $${Number(block.data.salePrice).toLocaleString()}<br>
                      <strong>Izoh:</strong> ${block.data.remarks}`;
        } else if (et === 'DOCUMENT_ADDED') {
            dotClass = 'dot-document'; badgeClass = 'badge-document';
            detail = `<strong>Hujjat:</strong> ${block.data.documentName}<br>
                      <strong>Yuklagan:</strong> ${block.data.uploadedBy}<br>
                      <strong>SHA-256:</strong> <span style="font-family:monospace;font-size:0.72rem;">${block.data.documentHash.slice(0,32)}...</span>`;
        }

        entry.innerHTML = `
            <div class="timeline-dot ${dotClass}"></div>
            <div class="timeline-box">
                <div class="timeline-box-header">
                    <span class="event-badge ${badgeClass}">${et.replace(/_/g,' ')}</span>
                    <span class="timeline-time">${new Date(block.timestamp).toLocaleString('uz-UZ')}</span>
                </div>
                <div class="timeline-detail">${detail}</div>
                <div class="timeline-hash">Blok #${block.index} | Hash: ${block.hash}</div>
            </div>
        `;
        wrap.appendChild(entry);
    });
    lucide.createIcons();
}

// ===== RENDER EXPLORER =====
window.renderExplorer = function () {
    const cont = document.getElementById('explorerBlocks');
    cont.innerHTML = '';

    const isValid = chain.validate();
    const validEl = document.getElementById('explorerChainValid');
    validEl.textContent = isValid ? '✅ Zanjir Yaxlit' : '⚠️ Zanjir Buzilgan';
    validEl.style.background = isValid ? 'rgba(52,211,153,0.12)' : 'rgba(248,113,113,0.12)';
    validEl.style.color = isValid ? 'var(--accent-green)' : 'var(--accent-red)';

    [...chain.chain].reverse().forEach(block => {
        const div = document.createElement('div');
        div.style.cssText = 'background:rgba(255,255,255,0.03);border:1px solid var(--border);padding:1.5rem;border-radius:14px;margin-bottom:1rem;border-left:4px solid var(--gold);';
        div.innerHTML = `
            <div style="display:flex;justify-content:space-between;margin-bottom:1rem;flex-wrap:wrap;gap:0.5rem;">
                <span style="font-weight:900;color:var(--gold);font-size:1.1rem;">Blok #${block.index}</span>
                <span style="font-size:0.78rem;color:var(--text-gray);font-family:monospace;">${new Date(block.timestamp).toLocaleString()}</span>
            </div>
            <div style="font-family:'JetBrains Mono',monospace;font-size:0.72rem;background:rgba(0,0,0,0.35);padding:1rem;border-radius:10px;color:var(--gold-light);word-break:break-all;margin-bottom:0.8rem;">
                <strong style="color:var(--text-gray);">Hash:</strong> ${block.hash}<br>
                <strong style="color:var(--text-gray);">Prev:</strong> ${block.previousHash}<br>
                <strong style="color:var(--text-gray);">Nonce:</strong> ${block.nonce}
            </div>
            <div style="font-size:0.82rem;color:var(--text-gray);">
                ${block.data.eventType ? `<strong style="color:var(--text-white);">${block.data.eventType}</strong> | ID: ${block.data.propertyId || '-'}` : block.data.info || ''}
            </div>
        `;
        cont.appendChild(div);
    });
};

// ===== UPDATE STATS =====
function updateStats() {
    const props = chain.getAllProperties();
    const history = chain.chain.filter(b => b.index > 0);
    const transfers = history.filter(b => b.data.eventType === 'OWNERSHIP_TRANSFER');
    const docs = history.filter(b => b.data.eventType === 'DOCUMENT_ADDED');

    document.getElementById('statTotal').textContent = Object.keys(props).length;
    document.getElementById('statBlocks').textContent = chain.chain.length;
    document.getElementById('statTransfers').textContent = transfers.length;
    document.getElementById('statDocs').textContent = docs.length;
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

init();
