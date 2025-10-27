export default {
  name: 'HeaderComponent',
  props: {
    datiAzienda: {
      type: Object,
      default: () => ({})
    }
  },
  template: `
    <nav class="main-navbar" aria-label="Menu principale">
      <div class="navbar-logo-container">
        <img src="images/rendiconta.jpg" alt="Logo RendiConta" class="logo-left">
        <img src="images/nabha.png" alt="Logo NabhaWorks" class="logo-right">
      </div>

      <div v-if="!datiAzienda.denominazione" class="ente-warning">
        Dati ente non impostati - vai su <a href="impostazioni.html">Impostazioni</a>
      </div>

      <div v-if="datiAzienda.denominazione" class="company-info">
        <h2 class="company-name">{{ datiAzienda.denominazione }}</h2>
        <p class="company-details">
          <span v-if="datiAzienda.codiceFiscale">CF: {{ datiAzienda.codiceFiscale }}</span>
          <span v-if="datiAzienda.partitaIva"> | P.IVA: {{ datiAzienda.partitaIva }}</span>
        </p>
      </div>

      <ul class="navbar-list">
        <li><a href="index.html">Home</a></li>
        <li><a href="registro.html">Registro Movimenti</a></li>
        <li><a href="bilancio.html">Bilancio</a></li>
        <li><a href="pianodeiconti.html">Piano dei Conti</a></li>
        <li><a href="impostazioni.html">Impostazioni</a></li>
        <li><a href="guida.html">Guida</a></li>
      </ul>
    </nav>
  `
}
