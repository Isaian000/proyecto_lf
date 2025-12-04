

function validarEmail(email) {
    let errorMsg;
    const EmailStatus = true; 

    if (typeof email !== 'string' || email.trim().length === 0) {
        errorMsg = "El email no puede estar vacío.";
        return {errorMsg};
    }

    const trimmedEmail = email.trim();
    const atIndex = trimmedEmail.indexOf('@');
    const lastDotIndex = trimmedEmail.lastIndexOf('.');

    // Verificar que el mail tiene '@' y no es el primer o ultimo digito
    if (atIndex <= 0 || atIndex === trimmedEmail.length - 1) {
        errorMsg = "Formato de email inválido: Falta o mal uso del símbolo '@'.";
        return {errorMsg};
    }

    // verificar qeue hay un "." despues de "@" para verificar dominio
    if (lastDotIndex < atIndex + 2) {
        errorMsg = "Formato de email inválido: El dominio debe contener un punto (ej. @dominio.com).";
        return {errorMsg};
    }

    // 3. verificar que hay un cxaracter o cadena despues del ultimo "."
    if (lastDotIndex === trimmedEmail.length - 1) {
        errorMsg = "Formato de email inválido: La extensión del dominio no puede estar vacía.";
        return {errorMsg};
    }

    return {EmailStatus};
}



function validarPassword(name, lastName, password) {
    let errorMsg;
    let PasswordStatus = false;
    let strength = "Muy Débil";

    // Verificar que la contrasela no esta vacia
    if (typeof password !== 'string' || password.length === 0) {
        errorMsg = "La contraseña no puede estar vacía.";
        return {errorMsg};
    }

    // Inicialización para el Automata para estados de aceptacion por longitud mediante variables globales
    const MIN_LENGTH_DEBIL = 8;  //
    const MIN_LENGTH_FUERTE = 12;

    // Estados del Autómata:
    // 0: Estado inicial
    // 1: Tiene minúscula
    // 2: Tiene minúscula y mayúscula
    // 3: Tiene minúscula, mayúscula y número
    // 4: Tiene minúscula, mayúscula, número y especial (Estado de Aceptación/Aceptación Fuerte)
    let currentState = 0;

    let hasUpper = false;
    let hasLower = false;
    let hasDigit = false;
    let hasSpecial = false;

    // arrejlo con carcateres especiales permitidos (conjunto S)
    const specialChars = ['!', '¡', '¿', '?', '(', ')', '&', '/', '%', '$',
        '#', '^', '*', '+', '-', '[', ']', '{', '}', ';', ':', ',', '.', '_', '<', '>','@','\\','|','~','=' ];

    // CORRECCIÓN: Se añade ': null' al final de la expresión ternaria de firstCharName
    const firstCharName = (name && name.length > 0) ? name[0].toLowerCase() : null;
    const firstCharLastName = (lastName && lastName.length > 0) ? lastName[0].toLowerCase() : null;
    const firstCharPassword = (password && password.length > 0) ? password[0].toLowerCase() : null;
    
    // Verifica que la primera letra del nombre y del apellido no sean el primer digito de la contraseña
    if (firstCharPassword) {
        if (firstCharName && firstCharPassword === firstCharName) {
            errorMsg = "El primer carácter de la contraseña no puede ser la primera letra de tu Nombre.";
            return {errorMsg};
        }
        if (firstCharLastName && firstCharPassword === firstCharLastName) {
            errorMsg = "El primer carácter de la contraseña no puede ser la primera letra de tu Apellido.";
            return {errorMsg};
        }
    }
    // =========================================================================


    // recorrido de los caracteres de la contraseña y entrar a los estados del automata
    for (let i = 0; i < password.length; i++) {
        const ch = password[i];

        // transiciones entre estados del automata
        if (ch >= 'a' && ch <= 'z') {
            hasLower = true;
            if (currentState === 0) currentState = 1; // 0 -> 1
        } else if (ch >= 'A' && ch <= 'Z') {
            hasUpper = true;
            if (currentState === 1) currentState = 2; // 1 -> 2
        } else if (ch >= '0' && ch <= '9') {
            hasDigit = true;
            if (currentState === 2) currentState = 3; // 2 -> 3
        } else if (specialChars.includes(ch)) {
            hasSpecial = true;
            if (currentState === 3) currentState = 4; // 3 -> 4 (Estado Final)
        }
    }


    // 2. Comprobación de la Longitud Mínima (Requisito básico)
    if (password.length < MIN_LENGTH_DEBIL) {
        errorMsg = `La contraseña debe tener al menos ${MIN_LENGTH_DEBIL} caracteres.`;
        return {errorMsg};
    }


    // 3. Evaluación de la Fuerza y Aceptación
    
    // Contraseña Muy Débil/Débil (Rechazada por política)
    if (currentState < 4) {
        const faltan = [];
        if (!hasLower) faltan.push('una letra minúscula');
        if (!hasUpper) faltan.push('una letra mayúscula');
        if (!hasDigit) faltan.push('un número');
        if (!hasSpecial) faltan.push('un carácter especial');

        // Determinación de la fuerza para el mensaje de error
        if (currentState === 0 && !hasLower) {
            strength = "Muy Débil";
            errorMsg = "Contraseña **Muy Débil**. Debe contener la secuencia completa del autómata (minúscula, mayúscula, número, especial). Faltan: " + faltan.join(', ').replace(/, ([^,]*)$/, ' y $1') + ".";
        } else {
            strength = "Débil";
            errorMsg = "Contraseña **Débil**. Debe contener: " + faltan.join(', ').replace(/, ([^,]*)$/, ' y $1') + ".";
        }
        // Impedir crear cuenta con contraseñas dbiles o muy debiles
        return {errorMsg, strength}; 
    }

    // Estado 4 alcanzado 
    if (currentState === 4) {
        if (password.length >= MIN_LENGTH_FUERTE) {
            strength = "Muy Fuerte";
            PasswordStatus = true;
        } else {
            strength = "Fuerte";
            PasswordStatus = true;
        }
    }
    
    return {PasswordStatus, strength};
}



if (typeof module !== 'undefined' && module.exports) {
    module.exports = { validarEmail, validarPassword };
}
if (typeof window !== 'undefined') {
    window.auth = window.auth || {};
    window.auth.validarEmail = validarEmail;
    window.auth.validarPassword = validarPassword;
}