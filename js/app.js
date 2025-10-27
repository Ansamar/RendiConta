// ======================================================
// RendiConta - App principale (Vue + PWA Ready)
// ======================================================

const { createApp } = Vue;

createApp({
  data() {
    return {
      currentTab: 'dashboard',
      transactions: [],
      cashBalance: { cash: 0, bank: 0 },
      modalVisible: false,
      modalTitle: '',
      editIndex: -1,
      form: {
        type: 'entrata',
        date: new Date().toISOString().slice(0, 10),
        amount: null,
        description: '',
        conto: '',
        direction: null
      },
      datiAzienda: {},
      pianoConti: [],
      contiDisponibili: []
    };
  },

  computed: {
    totalBalance() {
      return this.cashBalance.cash + this.cashBalance.bank;
    },
    recentTransactions() {
      return this.transactions.slice(-10).reverse();
    }
  },

  created() {
    this.loadTransactions();
    this.calculateBalance();
    this.caricaPianoConti();
    this.caricaDatiAzienda();
  },

  methods: {
    // ===================== SETTINGS =====================
    caricaDatiAzienda() {
      const dati = localStorage.getItem('datiAzienda');
      if (dati) {
        try {
          this.datiAzienda = JSON.parse(dati);
        } catch {
          this.datiAzienda = {};
        }
      }
    },

    // ===================== TRANSAZIONI =====================
    loadTransactions() {
      const saved = localStorage.getItem('rendicontA_transactions');
      this.transactions = saved ? JSON.parse(saved) : [];
    },

    saveTransactions() {
      localStorage.setItem('rendicontA_transactions', JSON.stringify(this.transactions));
      this.calculateBalance();
    },

    calculateBalance() {
      let cash = 0, bank = 0;
      this.transactions.forEach(tx => {
        const amount = parseFloat(tx.amount) || 0;
        if (tx.type === 'entrata') cash += amount;
        if (tx.type === 'uscita') cash -= amount;
        if (tx.type === 'trasferimento') {
          if (tx.direction === 'cassa_to_banca') {
            cash -= amount; bank += amount;
          } else {
            bank -= amount; cash += amount;
          }
        }
      });
      this.cashBalance = { cash, bank };
    },

    // ===================== MODALI =====================
    openAddModal(type) {
      this.form = {
        type: type || 'entrata',
        date: new Date().toISOString().slice(0,10),
        description: '',
        conto: '',
        amount: null,
        direction: type === 'trasferimento' ? 'cassa_to_banca' : null
      };
      this.modalTitle = `Nuova ${type}`;
      this.modalVisible = true;
    },

    editTransaction(index) {
      this.editIndex = index;
      this.form = { ...this.transactions[index] };
      this.modalTitle = 'Modifica Movimento';
      this.modalVisible = true;
    },

    closeModal() {
      this.modalVisible = false;
    },

    saveTransaction() {
      if (!this.form.description || !this.form.conto || !this.form.amount) {
        alert("Compila tutti i campi obbligatori!");
        return;
      }

      if (this.editIndex >= 0) {
        this.transactions[this.editIndex] = { ...this.form };
      } else {
        this.transactions.push({ ...this.form, id: Date.now() });
      }

      this.saveTransactions();
      this.modalVisible = false;
    },

    deleteTransaction(index) {
      if (confirm("Vuoi eliminare questo movimento?")) {
        this.transactions.splice(index, 1);
        this.saveTransactions();
      }
    },

    // ===================== PIANO DEI CONTI =====================
    caricaPianoConti() {
      const stored = localStorage.getItem('pianoConti');
      if (stored) {
        try {
          this.pianoConti = JSON.parse(stored);
          this.estraiConti();
        } catch {
          this.pianoConti = [];
        }
      }
    },

    estraiConti() {
      const conti = [];
      this.pianoConti.forEach(gruppo => {
        gruppo.mastri?.forEach(mastro => {
          mastro.conti?.forEach(conto => {
            const base = conto.codice ? `${conto.codice} - ${conto.nome}` : conto.nome;
            conti.push(base);
            conto.sottoconti?.forEach(sotto => {
              const sub = sotto.codice ? `${sotto.codice} - ${sotto.nome}` : sotto.nome;
              conti.push(sub);
            });
          });
        });
      });
      this.contiDisponibili = [...new Set(conti)].sort();
    },

    // ===================== NAVIGAZIONE =====================
    showReport() {
      window.location.href = "rendiconto.html";
    }
  },

  mounted() {
    // Aggiornamento automatico
    window.addEventListener('storage', () => {
      this.loadTransactions();
      this.caricaPianoConti();
    });

    // ===================== SERVICE WORKER =====================
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => console.log("✅ Service Worker registrato correttamente"))
        .catch((err) => console.error("❌ Errore Service Worker:", err));
    }
  }
}).mount("#app");
