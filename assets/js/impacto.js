/** Contenido y enlaces del selector de perfiles de la pantalla Impacto. */
(() => {
  'use strict';

  const profiles = {
    estudiante: {
      label: 'APRENDER Y EXPLORAR',
      title: 'Relaciona la teoría con el consumo cotidiano',
      description: 'Comprende cómo se estudian los patrones de consumo y qué aportan los indicadores a la interpretación del uso del agua.',
      example: 'Una forma de empezar: revisa los pasos de la metodología y consulta las ayudas de los indicadores.',
      href: 'investigacion.html#metodologia',
      action: 'Conocer la metodología'
    },
    gestor: {
      label: 'COMPRENDER PARA GESTIONAR',
      title: 'Reconoce qué información puede orientar la gestión',
      description: 'Conoce cómo la consulta de patrones de consumo puede apoyar la revisión de necesidades del servicio y el análisis técnico de los sistemas de abastecimiento.',
      example: 'Una forma de empezar: visita el panel y conoce las opciones de consulta previstas para población, indicador y comparación.',
      href: 'indicadores.html',
      action: 'Conocer el panel'
    },
    ciudadania: {
      label: 'ACERCAR EL CONOCIMIENTO',
      title: 'Descubre la relación entre tus hábitos y el agua',
      description: 'Comprende por qué el consumo cambia durante el día y cómo las actividades cotidianas forman parte de los patrones de una población.',
      example: 'Una forma de empezar: conoce cómo las rutinas de los hogares se relacionan con el consumo a lo largo del día.',
      href: 'investigacion.html#consumo-cotidiano',
      action: 'Comprender el consumo'
    }
  };
  const buttons = [...document.querySelectorAll('[data-audience]')];
  const contentFields = {
    'audience-label': 'label',
    'audience-title': 'title',
    'audience-description': 'description',
    'audience-example': 'example'
  };

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const profile = profiles[button.dataset.audience];
      if (!profile) return;

      buttons.forEach(item => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      Object.entries(contentFields).forEach(([id, field]) => {
        document.getElementById(id).textContent = profile[field];
      });
      const link = document.getElementById('audience-link');
      link.setAttribute('href', profile.href);
      link.textContent = profile.action + ' ↗';
    });
  });
})();
