document.addEventListener(
    "DOMContentLoaded",
    function () {


        /* =====================================
           BOTÓN ENTRAR
        ====================================== */

        const enterButton =
            document.getElementById(
                "enterButton"
            );


        enterButton.addEventListener(
            "click",
            function () {


                /*
                    Página que abriremos después.
                */

                window.location.href =
                    "pagina2.html";


            }
        );


    }
);