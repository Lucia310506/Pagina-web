const players = document.querySelectorAll(".player");
const dropZones = document.querySelectorAll(".drop-zone");
const playersContainer = document.getElementById("players");
const voteButton = document.getElementById("voteButton");
const error = document.getElementById("error");
const status = document.getElementById("status");

let draggedPlayer = null;


/* ==========================================
   ARRASTRAR CON RATÓN
========================================== */

players.forEach(player => {

    player.addEventListener("dragstart", function (event) {
        draggedPlayer = player;

        player.classList.add("dragging");

        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData(
            "text/plain",
            player.dataset.player
        );
    });

    player.addEventListener("dragend", function () {
        player.classList.remove("dragging");
        draggedPlayer = null;

        document.querySelectorAll(".drop-zone").forEach(zone => {
            zone.classList.remove("over");
        });
    });

});


/* ==========================================
   ZONAS DE DESTINO
========================================== */

dropZones.forEach(zone => {

    zone.addEventListener("dragover", function (event) {
        event.preventDefault();

        event.dataTransfer.dropEffect = "move";

        zone.classList.add("over");
    });


    zone.addEventListener("dragleave", function () {
        zone.classList.remove("over");
    });


    zone.addEventListener("drop", function (event) {

        event.preventDefault();

        zone.classList.remove("over");

        if (!draggedPlayer) {
            return;
        }

        // No permitir dos jugadores en el mismo puesto
        if (zone.querySelector(".player")) {
            return;
        }

        // Mover jugador
        zone.appendChild(draggedPlayer);

        updateState();
    });

});


/* ==========================================
   DEVOLVER JUGADOR A LA ZONA DE NOMINADOS
========================================== */

playersContainer.addEventListener("dragover", function (event) {
    event.preventDefault();
});


playersContainer.addEventListener("drop", function (event) {

    event.preventDefault();

    if (!draggedPlayer) {
        return;
    }

    playersContainer.appendChild(draggedPlayer);

    updateState();
});


/* ==========================================
   TOCAR / ARRASTRAR EN MÓVIL
========================================== */

players.forEach(player => {

    let startX = 0;
    let startY = 0;
    let clone = null;

    player.addEventListener(
        "touchstart",
        function (event) {

            const touch = event.touches[0];

            startX = touch.clientX;
            startY = touch.clientY;

            draggedPlayer = player;

            clone = player.cloneNode(true);

            clone.classList.add("touch-clone");

            clone.style.width = player.offsetWidth + "px";
            clone.style.height = player.offsetHeight + "px";

            document.body.appendChild(clone);

            moveClone(touch);

            event.preventDefault();

        },
        { passive: false }
    );


    player.addEventListener(
        "touchmove",
        function (event) {

            if (!clone) {
                return;
            }

            const touch = event.touches[0];

            moveClone(touch);

            document.querySelectorAll(".drop-zone").forEach(zone => {

                const rect = zone.getBoundingClientRect();

                const inside =
                    touch.clientX >= rect.left &&
                    touch.clientX <= rect.right &&
                    touch.clientY >= rect.top &&
                    touch.clientY <= rect.bottom;

                zone.classList.toggle("over", inside);

            });

            event.preventDefault();

        },
        { passive: false }
    );


    player.addEventListener(
        "touchend",
        function (event) {

            if (!clone) {
                return;
            }

            const touch = event.changedTouches[0];

            let targetZone = null;

            dropZones.forEach(zone => {

                const rect = zone.getBoundingClientRect();

                const inside =
                    touch.clientX >= rect.left &&
                    touch.clientX <= rect.right &&
                    touch.clientY >= rect.top &&
                    touch.clientY <= rect.bottom;

                if (inside) {
                    targetZone = zone;
                }

                zone.classList.remove("over");

            });


            clone.remove();
            clone = null;


            if (targetZone && !targetZone.querySelector(".player")) {

                targetZone.appendChild(player);

            }

            draggedPlayer = null;

            updateState();

        }
    );


    function moveClone(touch) {

        clone.style.left =
            (touch.clientX - clone.offsetWidth / 2) + "px";

        clone.style.top =
            (touch.clientY - clone.offsetHeight / 2) + "px";
    }

});


/* ==========================================
   OBTENER VOTOS
========================================== */

function getVoteData() {

    const votes = [];

    dropZones.forEach(zone => {

        const player = zone.querySelector(".player");

        if (player) {

            const position =
                Number(zone.closest(".position").dataset.position);

            const points =
                Number(zone.closest(".position").dataset.points);

            votes.push({
                jugador: Number(player.dataset.player),
                posicion: position,
                puntos: points
            });

        }

    });

    return votes;
}


/* ==========================================
   ACTUALIZAR BOTÓN
========================================== */

function updateState() {

    error.textContent = "";
    status.textContent = "";

    const votes = getVoteData();

    voteButton.disabled = votes.length !== 3;
}


/* ==========================================
   BOTÓN VOTAR
========================================== */

voteButton.addEventListener("click", async function () {

    const votes = getVoteData();

    if (votes.length !== 3) {

        error.textContent =
            "Debes seleccionar los 3 puestos antes de votar.";

        return;
    }


    const playerIds =
        votes.map(vote => vote.jugador);


    if (new Set(playerIds).size !== 3) {

        error.textContent =
            "No puedes repetir jugador.";

        return;
    }


    voteButton.disabled = true;

    error.textContent = "";

    status.textContent = "Enviando voto...";


    try {

        const response = await fetch(
            "guardar_voto.php",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    votos: votes
                })
            }
        );


        const result = await response.json();


        if (!response.ok || !result.ok) {

            throw new Error(
                result.error ||
                "No se ha podido guardar el voto."
            );

        }


        status.textContent =
            "¡Voto registrado correctamente!";

        status.style.color = "#d4af37";


        dropZones.forEach(zone => {

            zone.style.pointerEvents = "none";

        });


    } catch (err) {

        status.textContent = err.message;

        status.style.color = "#ff6b6b";

        voteButton.disabled = false;

    }

});


updateState();