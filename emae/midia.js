// Somente os caminhos aprovados. Uma nova edição recebe um novo identificador.
(() => {
  const origin = 'https://jpwaszlegloctkrfvpca.supabase.co/storage/v1/object/public/fotos/';
  const files = new Map(Object.entries({
  "Ema_acosta.jpg": "v261226-002",
  "anta_jmay.jpg": "v261226-005",
  "ariranha2_jmay.JPG": "v261226-006",
  "bacurau-tesoura_acosta.jpg": "v261226-007",
  "beija-flor-cinza_acosta.jpg": "v261226-008",
  "beija-flor-tesoura-verde_acosta.jpg": "v261226-009",
  "capivara1_jmay.jpg": "v261226-011",
  "chrysocyon_brachyurus_jmay.jpg": "v261226-013",
  "clamitans_jmay.jpg": "v261226-014",
  "fpeters/Akodon%20azarae_Fazenda%20rincao_Dom%20Pedrito_Rio%20Grande%20do%20Sul_Brazil_Felipe%20B.%20Peters.jpg": "v261226-015",
  "fpeters/Akodon%20paranaensis_Sao%20Francisco%20de%20Paula_RS__Brazil_Felipe%20B.%20Peters.jpg": "v261226-016",
  "fpeters/Catita%20(Monodelphis%20domestica)_APA%20do%20Boqueirao%20da%20Onca_Bahia_BRAZIL_Felipe%20B.%20Peters%20(3).jpg": "v261226-018",
  "fpeters/Conepatus%20chinga_Dom%20Pedrito_RS_BRAZIL_Felipe%20B.%20Peters%20(1).jpg": "v261226-019",
  "fpeters/Ctenomys%20flamarioni_Sao%20Jose%20do%20Norte_RS_BRAZIL_Felipe%20B.%20Peters%20(3)-3.jpg": "v261226-020",
  "fpeters/Cuica-lanosa%20(Caluromys%20philander)_Rosario_Maranhao_Brazil_Felipe%20B.%20Peters.jpg": "v261226-021",
  "fpeters/Didelphis%20marsupialis_Rosario_MA___Brazil_Felipe%20B.%20Peters.jpg": "v261226-022",
  "fpeters/Felipe%20Peters_jaguarundi_H.%20yagouaroundi_Cachoeira%20do%20Sul_RS_Brazil.jpg": "v261226-026",
  "fpeters/Jaritataca%20(Conepatus%20semistriatus)_APA%20do%20Boqueirao%20da%20Onca_Bahia%20_BRAZIL_Felipe%20B.%20Peters.jpg": "v261226-027",
  "fpeters/L.%20wiedii_Candiota_RS_Brazil_Felipe%20B.%20Peters__.JPG": "v261226-030",
  "fpeters/Leopardus%20geoffroyi_Candiota_RS_Brasil_Felipe%20B.%20Peters%20(3).jpg": "v261226-033",
  "fpeters/Lutreolina%20crassicaudata_St.%20Vitoria%20do%20palmar_RS_Felipe%20B.%20Peters%20(9).jpg": "v261226-034",
  "fpeters/Moco%20(Kerodon%20rupestris)_APA%20do%20Boqueirao%20da%20Onca_Bahia_BRAZIL_Felipe%20B.%20Peters.jpg": "v261226-040",
  "fpeters/Monodelphis%20dimidiata%20_Caxias%20do%20Sul_RS_BRAZIL_Felipe%20B.%20Peters%20(10).jpg": "v261226-041",
  "fpeters/Prea%20(Galea%20spixii)_APA%20do%20Boqueirao%20da%20Onca_Bahia_BRAZIL_Felipe%20B.%20Peters%20(1).jpg": "v261226-044",
  "fpeters/Punare%20(Thrichomys%20inermis)_APA%20do%20Boqueirao%20da%20Onca_Bahia_BRAZIL_Felipe%20B.%20Peters.jpg": "v261226-047",
  "fpeters/Rato-de-espinho%20(Euryzygomatomys%20spinosus)_Vale%20do%20rio%20das%20Antas_Cotipora_Rio%20Grande%20do%20Sul_Brazil_Felipe%20B.%20Peters%20(2).JPG": "v261226-048",
  "fpeters/Rato-de-fava%20(Wiedomys%20pyrrhorhinos)_APA%20do%20Boqueirao%20da%20Onca_Bahia_BRAZIL_Felipe%20B.%20Peters.jpg": "v261226-050",
  "fpeters/alt_Gamba-de-orelha-branca%20(Didelphis%20albiventris)_Rosario_Maranhao%20____Brazil_Felipe%20B.%20Peters.jpg": "v261226-053",
  "fpeters/dasypus-novemcinctus_Felipe%20B.%20Peters_Projeto%20Felinos%20do%20Pampa%20(19).jpg": "v261226-057",
  "fpeters/galictis-cuja_Felipe%20B.%20Peters_Projeto%20Felinos%20do%20Pampa%20(27).jpg": "v261226-058",
  "fpeters/tapiti_Felipe%20B.%20Peters_Projeto%20Felinos%20do%20Pampa%20(65).jpg": "v261226-059",
  "gaviao-belo_acosta.jpg": "v261226-062",
  "gaviao-de-cauda-curta_acosta.jpg": "v261226-063",
  "gaviao-gato_acosta.jpg": "v261226-064",
  "gaviao-pernilongo_acosta.jpg": "v261226-065",
  "gaviao-preto_acosta.jpg": "v261226-066",
  "jmay/WhatsApp%20Image%202026-06-21%20at%2012.56.06.jpeg": "v261226-068",
  "jmay/boa_constrictor.JPG": "v261226-071",
  "jmay/carcara.JPG": "v261226-073",
  "jmay/cervo_do_pantanal2.JPG": "v261226-076",
  "jmay/cyacare3.JPG": "v261226-080",
  "jmay/jaguatirica.jpeg": "v261226-082",
  "jmay/panthera-onca_jmay.jpeg": "v261226-089",
  "jmay/sagui_de_tufo_preto.jpg": "v261226-092",
  "lycalopex_gymnocercus_fpeters.jpg": "v261226-096",
  "marreca-cabocla_acosta.jpg": "v261226-097",
  "marreca-colheireira_acosta.jpg": "v261226-098",
  "marreca-cricri_acosta.jpg": "v261226-099",
  "marreca-de-coleira_acosta.jpg": "v261226-100",
  "marreca-rabo-de-espinho_acosta.jpg": "v261226-101",
  "nasua_nasua_acosta.jpg": "v261226-102",
  "prego-papo-amarelo_acosta.jpg": "v261226-105",
  "puma_concolor_jmay.jpg": "v261226-108",
  "rabo-branco-de-garganta-rajada_acosta.jpg": "v261226-109",
  "sagui-tufo-branco_acosta.jpg": "v261226-110"
}));
  function url(src, size) {
    if (typeof src !== 'string' || !src.startsWith(origin)) return src;
    const id = files.get(src.slice(origin.length));
    return id ? 'https://media.wildlens.com.br/' + id + '-' + size + '.webp' : src;
  }

  // Só aciona o tratamento de imagem indisponível da tela se o original também falhar.
  function image(size) {
    return function SpeciesPhoto(props) {
      const {src} = props;
      const [failed, setFailed] = React.useState(null);
      const preferred = url(src, size);
      if (preferred === src || failed === preferred) return React.createElement('img', props);
      return React.createElement('img', {...props, src: preferred, onError: () => setFailed(preferred)});
    };
  }
  globalThis.EmaeMedia = Object.freeze({
    // O serviço determina o acesso. Em caso de sinal contraditório, ocultar.
    visible(row) {
      return !!row && ['locked','is_locked'].every(k => !(k in row) || row[k] === false) &&
        ['unlocked','discovered','is_unlocked','is_discovered','can_view','image_available']
          .every(k => !(k in row) || row[k] === true);
    },
    // Projete também a autoria antes de montar a face, a legenda ou o diálogo.
    // Um bloqueio no invólucro prevalece sobre a foto da cópia.
    card(row, envelope = row) {
      if (!row) return null;
      if (this.visible(envelope) && this.visible(row) &&
          (!row.image_url || this.approved(row.image_url))) return row;
      return {...row, image_url:null, photographer:null, focal_x:null, focal_y:null, image_available:false};
    },
    approved(src) {
      if (typeof src !== 'string' || !src.trim()) return false;
      try {
        const u = new URL(src, location.href);
        if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password || u.hash) return false;
        if (u.origin === location.origin)
          return /\.(webp|jpe?g|png|avif)$/i.test(u.pathname) &&
            [...u.searchParams].every(([key,value]) => !value || (key==='v' && /^[\w.-]+$/.test(value)));
        return !u.search && (u.origin === 'https://media.wildlens.com.br' || u.href.startsWith(origin));
      } catch { return false }
    },
    url, Thumb: image('miniatura'), Card: image('carta'), Full: image('ampliacao')
  });
})();
