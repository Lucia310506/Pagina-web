document.addEventListener("DOMContentLoaded", () => {
    const enterButton = document.getElementById("enterButton");

    enterButton.addEventListener("click", () => {
        // En el siguiente paso crearemos la segunda página.
        // De momento dejamos preparada la navegación.
        window.location.href = "pagina2.html";
    });
});
