const playersContainer =
    document.getElementById("players");

const dropZones =
    document.querySelectorAll(".drop-zone");

const players =
    document.querySelectorAll(".player");

const voteButton =
    document.getElementById("voteButton");

const clearButton =
    document.getElementById("clearButton");

const error =
    document.getElementById("error");

const status =
    document.getElementById("status");


let draggedPlayer = null;

let dragClone = null;

let currentPointerId = null;


/* ==========================================
   INICIAR ARRASTRE
========================================== */

players.forEach(player => {

    player.addEventListener(
        "pointerdown",
        startDrag
    );

});


function startDrag(event) {

    if (
        status.textContent.includes(
            "registrado correctamente"
        )
    ) {
        return;
    }


    event.preventDefault();


    draggedPlayer =
        event.currentTarget;


    currentPointerId =
        event.pointerId;


    draggedPlayer.classList.add(
        "dragging"
    );


    dragClone =
        draggedPlayer.cloneNode(true);


    dragClone.classList.add(
        "drag-clone"
    );


    dragClone.style.width =
        draggedPlayer.offsetWidth + "px";


    dragClone.style.height =
        draggedPlayer.offsetHeight + "px";


    document.body.appendChild(
        dragClone
    );


    moveClone(event);


    try {

        draggedPlayer.setPointerCapture(
            event.pointerId
        );

    } catch (e) {
        // Algunos dispositivos pueden no soportarlo.
    }


    draggedPlayer.addEventListener(
        "pointermove",
        moveDrag
    );


    draggedPlayer.addEventListener(
        "pointerup",
        endDrag
    );


    draggedPlayer.addEventListener(
        "pointercancel",
        cancelDrag
    );

}


/* ==========================================
   MOVER
========================================== */

function moveDrag(event) {

    if (
        !draggedPlayer ||
        event.pointerId !== currentPointerId
    ) {
        return;
    }


    event.preventDefault();


    moveClone(event);

    clearHighlights();


    dropZones.forEach(zone => {

        const rect =
            zone.getBoundingClientRect();


        const inside =
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom;


        if (
            inside &&
            !zone.querySelector(".player")
        ) {

            zone.classList.add(
                "over"
            );

        }

    });

}


/* ==========================================
   MOVER CLON
========================================== */

function moveClone(event) {

    if (!dragClone) {
        return;
    }


    dragClone.style.left =
        (
            event.clientX -
            dragClone.offsetWidth / 2
        ) + "px";


    dragClone.style.top =
        (
            event.clientY -
            dragClone.offsetHeight / 2
        ) + "px";

}


/* ==========================================
   SOLTAR
========================================== */

function endDrag(event) {

    if (
        !draggedPlayer ||
        event.pointerId !== currentPointerId
    ) {
        return;
    }


    event.preventDefault();


    let targetZone = null;


    dropZones.forEach(zone => {

        const rect =
            zone.getBoundingClientRect();


        const inside =
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom;


        if (
            inside &&
            !zone.querySelector(".player")
        ) {

            targetZone = zone;

        }

    });


    /*
     * Si hemos soltado sobre una
     * posición libre, colocamos el jugador.
     */

    if (targetZone) {

        targetZone.appendChild(
            draggedPlayer
        );

    }


    finishDrag(event);

}


/* ==========================================
   CANCELAR
========================================== */

function cancelDrag(event) {

    finishDrag(event);

}


/* ==========================================
   FINALIZAR ARRASTRE
========================================== */

function finishDrag(event) {

    if (draggedPlayer) {

        draggedPlayer.classList.remove(
            "dragging"
        );


        try {

            draggedPlayer.releasePointerCapture(
                event.pointerId
            );

        } catch (e) {
            // No pasa nada si no existe captura.
        }


        draggedPlayer.removeEventListener(
            "pointermove",
            moveDrag
        );


        draggedPlayer.removeEventListener(
            "pointerup",
            endDrag
        );


        draggedPlayer.removeEventListener(
            "pointercancel",
            cancelDrag
        );

    }


    if (dragClone) {

        dragClone.remove();

        dragClone = null;

    }


    draggedPlayer = null;

    currentPointerId = null;


    clearHighlights();

    updateState();

}


/* ==========================================
   TOCAR JUGADOR COLOCADO
   PARA QUITARLO
========================================== */

dropZones.forEach(zone => {

    zone.addEventListener(
        "click",
        function (event) {

            const player =
                event.target.closest(
                    ".drop-zone .player"
                );


            if (!player) {
                return;
            }


            playersContainer.appendChild(
                player
            );


            updateState();

        }
    );

});


/* ==========================================
   BOTÓN VACIAR
========================================== */

clearButton.addEventListener(
    "click",
    function () {

        dropZones.forEach(zone => {

            const player =
                zone.querySelector(
                    ".player"
                );


            if (player) {

                playersContainer.appendChild(
                    player
                );

            }

        });


        error.textContent = "";

        status.textContent = "";

        status.style.color = "";


        updateState();

    }
);


/* ==========================================
   LIMPIAR RESALTADOS
========================================== */

function clearHighlights() {

    dropZones.forEach(zone => {

        zone.classList.remove(
            "over"
        );

    });

}


/* ==========================================
   OBTENER VOTOS
========================================== */

function getVoteData() {

    const votes = [];


    dropZones.forEach(zone => {

        const player =
            zone.querySelector(
                ".player"
            );


        if (player) {

            votes.push({

                jugador:
                    Number(
                        player.dataset.player
                    ),

                posicion:
                    Number(
                        zone.dataset.position
                    ),

                puntos:
                    Number(
                        zone.dataset.points
                    )

            });

        }

    });


    return votes;

}


/* ==========================================
   ACTUALIZAR ESTADO
========================================== */

function updateState() {

    error.textContent = "";

    status.textContent = "";

    status.style.color = "";


    const votes =
        getVoteData();


    voteButton.disabled =
        votes.length !== 3;

}


/* ==========================================
   BOTÓN VOTAR
========================================== */

voteButton.addEventListener(
    "click",
    async function () {

        const votes =
            getVoteData();


        if (votes.length !== 3) {

            error.textContent =
                "Debes seleccionar los 3 puestos antes de votar.";

            return;

        }


        const playerIds =
            votes.map(
                vote => vote.jugador
            );


        if (
            new Set(playerIds).size !== 3
        ) {

            error.textContent =
                "No puedes repetir jugador.";

            return;

        }


        voteButton.disabled = true;

        clearButton.disabled = true;


        error.textContent = "";

        status.textContent =
            "Enviando voto...";


        try {

            const response =
                await fetch(
                    "guardar_voto.php",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({
                                votos: votes
                            })
                    }
                );


            const result =
                await response.json();


            if (
                !response.ok ||
                !result.ok
            ) {

                throw new Error(
                    result.error ||
                    "No se ha podido guardar el voto."
                );

            }


            status.textContent =
                "¡Voto registrado correctamente!";


            status.style.color =
                "#d4af37";


            /*
             * Bloquear las posiciones
             * después de votar.
             */

            dropZones.forEach(zone => {

                zone.style.pointerEvents =
                    "none";

            });


        } catch (err) {

            status.textContent =
                err.message;


            status.style.color =
                "#ff6b6b";


            voteButton.disabled =
                false;


            clearButton.disabled =
                false;

        }

    }
);


/* ==========================================
   INICIO
========================================== */

updateState();