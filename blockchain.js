/**
 * PropChain - Ko'chmas Mulk Blockchain Engine
 * Real Estate Ownership, Transfer & Document Registry
 */

class Block {
    constructor(index, timestamp, data, previousHash = '') {
        this.index = index;
        this.timestamp = timestamp;
        this.data = data;
        this.previousHash = previousHash;
        this.nonce = 0;
        this.hash = '';
    }

    async calculateHash() {
        const dataStr = this.index + this.previousHash + this.timestamp + JSON.stringify(this.data) + this.nonce;
        const msgBuffer = new TextEncoder().encode(dataStr);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    async mine(difficulty) {
        this.hash = await this.calculateHash();
        while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join("0")) {
            this.nonce++;
            this.hash = await this.calculateHash();
        }
    }
}

class PropChain {
    constructor() {
        this.chain = [];
        this.difficulty = 3;
        this.accessControl = {}; // propertyId -> { publicAccess: bool, allowedUsers: [] }
    }

    async init() {
        const stored = localStorage.getItem('propChainData');
        const accessStored = localStorage.getItem('propChainAccess');

        if (accessStored) {
            this.accessControl = JSON.parse(accessStored);
        }

        if (stored) {
            const raw = JSON.parse(stored);
            this.chain = raw.map(b => {
                const block = new Block(b.index, b.timestamp, b.data, b.previousHash);
                block.hash = b.hash;
                block.nonce = b.nonce;
                return block;
            });
        } else {
            const genesis = new Block(0, new Date().toISOString(), {
                info: "PropChain Ko'chmas Mulk Tarmog'i - Genesis Block"
            }, "0");
            await genesis.mine(this.difficulty);
            this.chain.push(genesis);
            this.save();
        }
    }

    // Register a new property
    async registerProperty(propertyId, type, address, owner, area, price, description) {
        const data = {
            eventType: 'PROPERTY_REGISTERED',
            propertyId,
            propertyType: type, // UY, YER, OFIS, KVARTIRA
            address,
            owner,
            area,           // square meters
            price,          // price in USD
            description,
            documents: [],
            timestamp: new Date().toISOString()
        };
        const block = new Block(this.chain.length, new Date().toISOString(), data, this.chain[this.chain.length - 1].hash);
        await block.mine(this.difficulty);
        this.chain.push(block);

        // Default access control: public
        this.accessControl[propertyId] = { publicAccess: true, allowedUsers: [] };
        this.saveAccess();
        this.save();
        return block;
    }

    // Transfer ownership
    async transferOwnership(propertyId, fromOwner, toOwner, salePrice, remarks) {
        const data = {
            eventType: 'OWNERSHIP_TRANSFER',
            propertyId,
            fromOwner,
            toOwner,
            salePrice,
            remarks,
            timestamp: new Date().toISOString()
        };
        const block = new Block(this.chain.length, new Date().toISOString(), data, this.chain[this.chain.length - 1].hash);
        await block.mine(this.difficulty);
        this.chain.push(block);
        this.save();
        return block;
    }

    // Add a document hash to blockchain
    async addDocument(propertyId, docName, docHash, uploadedBy) {
        const data = {
            eventType: 'DOCUMENT_ADDED',
            propertyId,
            documentName: docName,
            documentHash: docHash,
            uploadedBy,
            timestamp: new Date().toISOString()
        };
        const block = new Block(this.chain.length, new Date().toISOString(), data, this.chain[this.chain.length - 1].hash);
        await block.mine(this.difficulty);
        this.chain.push(block);
        this.save();
        return block;
    }

    // Update access control
    setAccess(propertyId, publicAccess, allowedUsers = []) {
        this.accessControl[propertyId] = { publicAccess, allowedUsers };
        this.saveAccess();
    }

    canAccess(propertyId, userName) {
        const ctrl = this.accessControl[propertyId];
        if (!ctrl) return false;
        if (ctrl.publicAccess) return true;
        return ctrl.allowedUsers.includes(userName);
    }

    // Get full history of a property
    getPropertyHistory(propertyId) {
        return this.chain.filter(b => b.index > 0 && b.data.propertyId === propertyId);
    }

    // Get all unique properties (latest state per property)
    getAllProperties() {
        const props = {};
        this.chain.forEach(block => {
            if (block.index > 0 && block.data.propertyId) {
                const pid = block.data.propertyId;
                if (!props[pid]) {
                    props[pid] = { ...block.data };
                } else {
                    // Update owner on transfer
                    if (block.data.eventType === 'OWNERSHIP_TRANSFER') {
                        props[pid].owner = block.data.toOwner;
                        props[pid].price = block.data.salePrice;
                        props[pid].lastEvent = block.data.eventType;
                    }
                }
            }
        });
        return props;
    }

    // Verify current owner of a property
    getCurrentOwner(propertyId) {
        const history = this.getPropertyHistory(propertyId);
        let owner = null;
        history.forEach(b => {
            if (b.data.eventType === 'PROPERTY_REGISTERED') owner = b.data.owner;
            if (b.data.eventType === 'OWNERSHIP_TRANSFER') owner = b.data.toOwner;
        });
        return owner;
    }

    // Validate chain integrity
    validate() {
        for (let i = 1; i < this.chain.length; i++) {
            if (this.chain[i].previousHash !== this.chain[i - 1].hash) return false;
        }
        return true;
    }

    save() {
        localStorage.setItem('propChainData', JSON.stringify(this.chain));
    }

    saveAccess() {
        localStorage.setItem('propChainAccess', JSON.stringify(this.accessControl));
    }
}

export default PropChain;
