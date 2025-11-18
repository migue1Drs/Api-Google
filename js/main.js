const API_KEY = "AIzaSyB58J4Rb1sS7_1lGdkxH-x4AVNooLjk8q4";
const MODEL = "gemini-2.5-flash"; // Modelo actualizado a 2.5

const temas = [
    // Temas de HTML
    "Diferencia entre elementos 'block' e 'inline' en HTML",
    "Uso de etiquetas semánticas de HTML (como <nav>, <article>, <aside>)",
    "Atributos comunes de HTML (src, href, alt, id, class)",
    "Estructura básica de un formulario HTML (<form>, <input>, <label>)",

    // Temas de CSS
    "Concepto del Box Model en CSS (margin, padding, border, content)",
    "Diferencia entre selectores CSS (ID, clase, etiqueta)",
    "Concepto de especificidad en CSS",
    "Uso de Flexbox para alinear elementos",
    "Uso de Media Queries para diseño responsive",
    
    // Temas de JavaScript
    "Manipulación del DOM (getElementById, querySelector, createElement)",
    "Cómo añadir un event listener en JavaScript (addEventListener)",
    "Diferencia entre let, const y var",
    "Operadores de comparación (== vs ===)",
    "Concepto de 'arrow functions' (funciones de flecha)"
];

const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;

const requestApi = async () => {
    const temaAleatorio = temas[Math.floor(Math.random() * temas.length)];
    const prompt = `En el contexto de JavaScript, CSS y HTML. Genera una pregunta de opción múltiple sobre el siguiente tema ${temaAleatorio}. Proporciona cuatro opciones de respuesta y señala cuál es la correcta.      
                Genera la pregunta y su respuesta(solo una respuesta correcta) en formato JSON como el siguiente ejemplo, asegurándote de que el resultado SÓLO contenga el objeto JSON y no texto adicional enseguida te doy dos ejemplos:  
                1. Sobre arreglos en JavaScript:
                {
                "question": "¿Cuál de los siguientes métodos agrega un elemento al final de un arreglo en JavaScript?",
                "options": [
                    "a) shift()",
                    "b) pop()",
                    "c) push()",
                    "d) unshift()",
                ],
                "correct_answer": "c) push()",
                "explanation": "El método push() agrega uno o más elementos al final de un arreglo y devuelve la nueva longitud del arreglo."
                }
                2. Sobre eventos en JavaScript:
                {
                "question": "¿Cuál de los siguientes eventos se dispara cuando un usuario hace clic en un elemento HTML?",
                "options": [
                    "a) onmouseover",
                    "b) onclick",
                    "c) onload",
                    "d) onsubmit"
                ],
                "correct_answer": "b) onclick",
                "explanation": "El evento 'onclick' se dispara cuando un usuario hace clic en un elemento HTML, permitiendo ejecutar funciones en respuesta a ese clic."
                }
                
                `;

    try {
        const response = await fetch(
            url,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }],
                    // Opcional: añadir la configuración de generación
                    generationConfig: {
                        temperature: 0.25,
                        responseMimeType: "application/json"
                    },
                }),
            }
        );

        // Manejo de errores de HTTP
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Error HTTP ${response.status}: ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();
        console.log("Respuesta transformada a json:", data);

        
        // Extracción simple del texto de la respuesta, asumiendo que la respuesta tiene al menos una 'candidate' y 'part'     
        const textResult = data?.candidates?.[0]?.content?.parts?.[0]?.text;

        const textResultTrimmed = textResult.trim();
        const firstBraceIndex = textResultTrimmed.indexOf('{');
        const lastBraceIndex = textResultTrimmed.lastIndexOf('}');
        const jsonString = textResultTrimmed.substring(firstBraceIndex, lastBraceIndex + 1);


        if (jsonString) {            
            const questionData = JSON.parse(jsonString);
            console.log(questionData);
            return questionData;
        } else {
            console.log("No se pudo extraer el texto de la respuesta.");
        }

    } catch (error) {   
        console.error("Hubo un error en la petición:", error);
        throw error;
    }
}

const crearElemento = ( data , n ) => {
    const fieldset_container = document.createElement('fieldset');
    const legend_question = document.createElement('legend');
    const div_options = document.createElement('div');
    const span_question = document.createElement('span');
    const span_marca = document.createElement('span');
    span_marca.id = `span-${n}`;
    span_marca.className = 'span_marca';
    span_question.textContent = `${ n + 1 }. ${data.question}`;
    legend_question.appendChild(span_question);
    legend_question.appendChild(span_marca);

    data.options.forEach( ( op, i ) =>{
        const div_option = document.createElement('div');
        const input_option = document.createElement('input');
        const label_option = document.createElement('label');
        const optionId = `question-${n}-option-${i}`;
        input_option.id = optionId;
        input_option.type = 'radio'
        input_option.name = `question-${n}`;
        input_option.value = op;
        label_option.htmlFor = optionId;
        label_option.textContent = op;
        if (i === 0) input_option.required = true;
        
        div_option.appendChild(input_option);
        div_option.appendChild(label_option);
        div_option.className = 'option';
        div_options.appendChild(div_option);
    });

    fieldset_container.appendChild(legend_question);
    fieldset_container.appendChild(div_options);
    fieldset_container.className = 'question';
    div_options.className = 'options_container';

    return fieldset_container;
}

const cargarData = async ()=>{
    const div_loader = document.getElementById('loader');

    div_loader.style.display = 'inline';
    document.getElementById('question_container').innerHTML='';
    
    try {
        const data_request = await requestApi();
        if(data_request){
            div_loader.style.display = 'none';
            return  data_request;
        }

    } catch (e) {
        div_loader.style.display = 'none';
        document.getElementById('question_container').innerHTML=`
            <p class='error'>Error al cargar la pregunta!!.</p>
            <button type="button" id="btn_recargar" class="button">Volver a intentar</button>
        `;
        console.log(e);
        return null;
    
    }
} 

window.onload = async ()  =>{
    const form_container = document.getElementById('form_container');
    const span_correctas = document.getElementById('correctas');
    const span_incorrectas = document.getElementById('incorrectas');
    const btn_enviar = document.getElementById('btn_enviar');
    const btn_siguiente = document.getElementById('btn_siguiente');
    const mostrar_explicacion = document.getElementById('mostrar_explicacion');
    const p_respuesta = document.getElementById('respuesta_correcta');
    const p_explicacion = document.getElementById('explicacion');
    const question_container=document.getElementById('question_container');
 
    const numeroPreguntas = 5;

    localStorage.setItem('correctas' , 0);
    localStorage.setItem('incorrectas' , 0);

    let data = null;
    let contador = 0;
    let respuesta_seleccionada = null;
    data = await cargarData();
    if (data) {
        question_container.appendChild(crearElemento( data , contador));
        btn_enviar.style.display = 'inline';
    }


    form_container.addEventListener( 'submit' , (e) => {
        e.preventDefault();

        respuesta_seleccionada = new FormData( e.target );
        const opcionElegida = respuesta_seleccionada.get(`question-${contador}`);

        if (!opcionElegida) {
            alert("¡Por favor, selecciona una opción antes de enviar!");
            return; 
        }
        
        const inputCorrecto = document.querySelector(`input[name="question-${contador}"][value="${data.correct_answer}"]`);

   
         let labelCorrecta = null;
        if (inputCorrecto) {
        labelCorrecta = document.querySelector(`label[for="${inputCorrecto.id}"]`);
        }
        const span_marcar = document.getElementById(`span-${contador}`);

        if (labelCorrecta) {
            labelCorrecta.classList.add('correcta');
        }

        if ( opcionElegida == data.correct_answer){
            localStorage.setItem('correctas', parseInt(localStorage.getItem('correctas')) + 1);
            span_marcar.style.backgroundImage=`url('./icons/correcto.svg')`;

        } else {
            localStorage.setItem('incorrectas', parseInt(localStorage.getItem('incorrectas')) + 1);
            const inputSeleccionado = document.querySelector(`input[name="question-${contador}"][value="${opcionElegida}"]`);
            let labelSeleccionada = null;
            if (inputSeleccionado) {
                 labelSeleccionada = document.querySelector(`label[for="${inputSeleccionado.id}"]`);
            }
            if (labelSeleccionada) {
                labelSeleccionada.classList.add('incorrecta');
            }
            span_marcar.style.backgroundImage=`url('./icons/incorrecto.svg')`;
        }

        const inputs = document.querySelectorAll(`input[name="question-${contador}"]`);
        inputs.forEach(input => {
            input.disabled = true;
        });

        mostrar_explicacion.style.display = 'flex';
        p_respuesta.textContent= `Respuesta correcta: ${data.correct_answer}`;
        p_explicacion.textContent = `Explicación: ${data.explanation}`;
        span_correctas.textContent = localStorage.getItem('correctas');
        span_incorrectas.textContent = localStorage.getItem('incorrectas');   
        

        btn_enviar.style.display = 'none';
        btn_siguiente.style.display = 'inline';

        if( contador === numeroPreguntas - 1 ){
            btn_siguiente.textContent = 'Terminar Trivia';
        }   
    })
    
   
    form_container.addEventListener('click' , async (e) => {
        
        if (e.target.id === 'btn_siguiente') {

            mostrar_explicacion.style.display = 'none';
            btn_siguiente.style.display = 'none';
            
            contador++; // Incrementamos el contador
            
      
            if (contador >= numeroPreguntas){ 
                btn_enviar.style.display = 'none';
                question_container.innerHTML = `<p style = 'text-align : center'> ¡Trivia Terminado! Tu puntaje es: ${localStorage.getItem('correctas')}/${numeroPreguntas} </p>`
                return;
            }
            data = await cargarData();
            
            if (data) {
                question_container.appendChild(crearElemento( data , contador));
                btn_enviar.style.display = 'inline';
            }
        }

       
        if (e.target.id === 'btn_recargar') {
            btn_enviar.style.display = 'none';
            
  
            data = await cargarData(); 
            
            if (data) {
                question_container.appendChild(crearElemento(data, contador));
                btn_enviar.style.display = 'inline';
            }
        }
    });



};
