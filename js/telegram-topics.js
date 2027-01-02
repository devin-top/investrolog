(() => {
    const topics = document.getElementById('topics');
    document.querySelectorAll('button[aria-controls="topics"]').forEach(button => {
        button.addEventListener('click', () => {
            topics.showModal();
            topics.scrollTop = 0;
        });
    });
    topics.addEventListener('click', event => {
        if (event.target !== topics) return;
        const rect = topics.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) topics.close();
    });
})();
