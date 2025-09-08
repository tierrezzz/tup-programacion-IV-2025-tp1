import express from 'express';

const app = express();
const PORT = 3000; // Puerto diferente al ejercicio 1

// Middleware para parsear JSON
app.use(express.json());

// Arreglo para almacenar los alumnos
let alumnos = [];

// Función para calcular promedio y estado
const calcularPromedioYEstado = (notas) => {
    const promedio = (notas[0] + notas[1] + notas[2]) / 3;
    let estado;
    
    if (promedio < 6) {
        estado = 'reprobado';
    } else if (promedio >= 6 && promedio < 8) {
        estado = 'aprobado';
    } else {
        estado = 'promocionado';
    }
    
    return { promedio, estado };
};

// Función para validar notas
const validarNotas = (notas) => {
    if (!Array.isArray(notas) || notas.length !== 3) {
        return { valido: false, error: 'Debe proporcionar exactamente 3 notas' };
    }
    
    for (let i = 0; i < notas.length; i++) {
        if (typeof notas[i] !== 'number') {
            return { valido: false, error: `La nota ${i + 1} debe ser un número` };
        }
        if (notas[i] < 0 || notas[i] > 10) {
            return { valido: false, error: `La nota ${i + 1} debe estar entre 0 y 10` };
        }
    }
    
    return { valido: true };
};

// POST - Crear nuevo alumno
app.post("/alumnos", (req, res) => {

    const { nombre, notas } = req.body;
    
    // Validaciones
    if (!nombre || !notas) {
        return res.status(400).json({ error: 'Faltan parametros: nombre y notas son requeridos' });
    }
    
    if (typeof nombre !== 'string') {
        return res.status(400).json({ error: 'El nombre debe ser una cadena de texto' });
    }
    
    // Verificar si el alumno ya existe
    const alumnoExistente = alumnos.find(a => a.nombre.toLowerCase() === nombre.toLowerCase());
    if (alumnoExistente) {
        return res.status(409).json({ message: 'Ya existe un alumno con ese nombre' });
    }
    
    // Validar notas
    const validacionNotas = validarNotas(notas);
    if (!validacionNotas.valido) {
        return res.status(400).json({ message: validacionNotas });
    }
    
    // Crear alumno
    const alumno = {
        id: alumnos.length + 1,
        nombre,
        notas
    };
    
    alumnos.push(alumno);
    
    res.status(201).json({
        mensaje: 'Alumno creado exitosamente',
        alumno
    });
});

// GET - Obtener todos los alumnos
app.get("/alumnos", (req, res) => {
    const alumnosConPromedio = alumnos.map(alumno => {
        const { promedio, estado } = calcularPromedioYEstado(alumno.notas);
        return {
            ...alumno,
            promedio: parseFloat(promedio.toFixed(2)),
            estado
        };
    });
    
    res.json({success:true , data: alumnosConPromedio
    });
});

// GET - Obtener alumno por ID
app.get('/alumnos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID debe ser un numero' });
    }
    
    const alumno = alumnos.find(a => a.id === id);
    
    if (!alumno) {
        return res
        .status(404)
        .json({ error: 'Alumno no encontrado' });
    }
    
    const { promedio, estado } = calcularPromedioYEstado(alumno.notas);
    
    res.json({
        ...alumno,
        promedio: parseFloat(promedio.toFixed(2)),
        estado
    });
});

// GET - Obtener alumno por nombre
app.get("/alumnos/nombre/:nombre", (req, res) => {
    const { nombre } = req.params;
    
    const alumno = alumnos.find(a => a.nombre.toLowerCase() === nombre.toLowerCase());
    
    if (!alumno) {
        return res
        .status(404)
        .json({ error: 'Alumno no encontrado' });
    }
    
    const { promedio, estado } = calcularPromedioYEstado(alumno.notas);
    
    res.json({
        ...alumno,
        promedio: parseFloat(promedio.toFixed(2)),
        estado
    });
});

// PUT - Actualizar alumno por ID
app.put("/alumnos/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const { nombre, notas } = req.body;
    
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID debe ser un número' });
    }
    
    const alumnoIndex = alumnos.findIndex(a => a.id === id);
    
    if (alumnoIndex === -1) {
        return res.status(404).json({ error: 'Alumno no encontrado' });
    }
    
    // Validar nombre si se proporciona
    if (nombre && typeof nombre !== 'string') {
        return res.status(400).json({ error: 'El nombre debe ser una cadena de texto' });
    }
    
    // Verificar si el nuevo nombre ya existe (excluyendo el alumno actual)
    if (nombre) {
        const nombreExistente = alumnos.find(a => 
            a.id !== id && a.nombre.toLowerCase() === nombre.toLowerCase()
        );
        if (nombreExistente) {
            return res
            .status(409)
            .json({ error: 'Ya existe otro alumno con ese nombre' });
        }
    }
    
    // Validar notas si se proporcionan
    if (notas) {
        const validacionNotas = validarNotas(notas);
        if (!validacionNotas.valido) {
            return res
            .status(400)
            .json({error: 'debe ser numero entero'});
        }
    }
    
    // Actualizar alumno
    alumnos[alumnoIndex] = {
        ...alumnos[alumnoIndex],
        nombre: nombre || alumnos[alumnoIndex].nombre,
        notas: notas || alumnos[alumnoIndex].notas
    };
    
    res.json({
        mensaje: "Alumno actualizado exitosamente",
        alumno: alumnos[alumnoIndex]
    });
});

// DELETE - Eliminar alumno por ID
app.delete("/alumnos/:id", (req, res) => {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID debe ser un número' });
    }
    
    const alumnoIndex = alumnos.findIndex(a => a.id === id);
    
    if (alumnoIndex === -1) {
        return res.status(404).json({ error: 'Alumno no encontrado' });
    }
    
    const alumnoEliminado = alumnos.splice(alumnoIndex, 1)[0];
    
    res.json({succes:true,
        mensaje: 'Alumno eliminado exitosamente',
      
    });
});

// DELETE - Eliminar todos los alumnos
app.delete("/alumnos", (req, res) => {
    const cantidadEliminada = alumnos.length;
    alumnos = [];
    
    res.json({
        mensaje: 'Todos los alumnos han sido eliminados',
        eliminados: cantidadEliminada
    });
});
// DELETE - Eliminar por id

app.delete("/alumnos/:id", (req, res) => {

    // validar id
    const id = Number(req.params.id);
    
    // verifico que el id sea un entero positivo
    if (!Number.isInteger(id) || isNaN(id) || id <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Parametro id no valido" });
    }
    
    // Buscar alumno
    let alumnoEncontrado = alumnos.find((r) => r.id === id);
    if (!alumnoEncontrado) {
      return res
        .status(404)
        .json({ success: false, message: " Alumno no encontrado" });
    }
    

    alumnos = alumnos.filter((r) => r.id !== id);

    // retornar rectangulo
    res.json({ success: true, data: alumnoEncontrado });
    });




// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor de alumnos ejecutándose en http://localhost:${PORT}`);
});