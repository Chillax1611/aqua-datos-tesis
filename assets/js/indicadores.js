/** Pestañas, filtros conceptuales y ayudas del panel de indicadores. */
(() => {
  'use strict';

  const descriptions = {
    curva: {
      eyebrow: 'PATRÓN HORARIO',
      heading: 'Variación ilustrativa del consumo',
      note: 'La curva es únicamente un ejemplo gráfico y no representa datos reales de consumo.'
    },
    kh: {
      eyebrow: 'COEFICIENTE MÁXIMO HORARIO',
      heading: 'Exploración conceptual del coeficiente Kh',
      note: 'Esta vista representa dónde se mostraría Kh; no existen resultados cargados en esta maqueta.'
    },
    comparar: {
      eyebrow: 'ANÁLISIS COMPARATIVO',
      heading: 'Comparación entre poblaciones',
      note: 'La comparación será posible después de validar la base de datos. Los trazos mostrados siguen siendo ilustrativos.'
    }
  };
  const tabs = [...document.querySelectorAll('[data-analysis-tab]')];

  function selectTab(key) {
    const description = descriptions[key] || descriptions.curva;
    tabs.forEach(button => {
      const selected = button.dataset.analysisTab === key;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
    });
    document.getElementById('v3-chart-eyebrow').textContent = description.eyebrow;
    document.getElementById('v3-chart-heading').textContent = description.heading;
    document.getElementById('v3-chart-note').textContent = description.note;
  }

  tabs.forEach(button => {
    button.addEventListener('click', () => selectTab(button.dataset.analysisTab));
  });

  const fields = [...document.querySelectorAll('#v3-pop,#v3-metric,#v3-compare')];
  fields.forEach(field => {
    field.addEventListener('change', () => {
      document.getElementById('v3-filter-message').textContent =
        'Vista conceptual modificada. Aún no hay datos reales conectados; los indicadores permanecen sin valores.';
    });
  });

  document.querySelectorAll('.term-help').forEach(button => {
    function setExpanded(expanded) {
      button.setAttribute('aria-expanded', String(expanded));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !expanded;
    }

    button.addEventListener('click', () => {
      setExpanded(button.getAttribute('aria-expanded') !== 'true');
    });
    button.addEventListener('keydown', event => {
      if (event.key === 'Escape') setExpanded(false);
    });
  });
})();
