import express from 'express';

const app = express();
const PORT = 3000;

app.use(express.json());
let tareas = [];

const validarTarea = (nombre, completada) => {
    if (!nombre || typeof nombre !== 'string') {
        return { valido: false, error: 'El nombre es requerido y debe ser una cadena de texto' };
    }
    
    if (completada !== undefined && typeof completada !== 'boolean') {
        return { valido: false, error: 'completada debe ser un valor booleano' };
    }
    
    return { valido: true };
};

// POST - Crear nueva tarea
app.post('/tareas', (req, res) => {
    const { nombre, completada = false } = req.body;
    
    const validacion = validarTarea(nombre, completada);
    if (!validacion.valido) {
        return res.status(400).json({ error: validacion.error });
    }
    
    const tareaExistente = tareas.find(t => 
        t.nombre.toLowerCase() === nombre.toLowerCase()
    );
    
    if (tareaExistente) {
        return res.status(409).json({ error: 'Ya existe una tarea con ese nombre' });
    }
    
    const tarea = {
        id: tareas.length + 1,
        nombre,
        completada,
        fechaCreacion: new Date().toISOString(),
        fechaActualizacion: new Date().toISOString()
    };
    
    tareas.push(tarea);
    
    res.status(201).json({
        mensaje: 'Tarea creada exitosamente',
        tarea
    });
});

// GET - Obtener todas las tareas (con filtro opcional)
app.get('/tareas', (req, res) => {
    const { completada } = req.query;
    let tareasFiltradas = [...tareas];
    
    if (completada !== undefined) {
        const esCompletada = completada.toLowerCase() === 'true';
        tareasFiltradas = tareas.filter(t => t.completada === esCompletada);
    }
    
    tareasFiltradas.sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
    
    res.json({
        total: tareasFiltradas.length,
        tareas: tareasFiltradas
    });
});

// GET - Obtener tarea por ID
app.get('/tareas/:id', (req, res) => {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID debe ser un número' });
    }
    
    const tarea = tareas.find(t => t.id === id);
    
    if (!tarea) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
    }
    
    res.json(tarea);
});

// GET - Obtener tarea por nombre
app.get('/tareas/nombre/:nombre', (req, res) => {
    const { nombre } = req.params;
    
    const tarea = tareas.find(t => 
        t.nombre.toLowerCase() === nombre.toLowerCase()
    );
    
    if (!tarea) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
    }
    
    res.json(tarea);
});

// GET - Obtener estadísticas de tareas
app.get('/tareas/estadisticas', (req, res) => {
    const totalTareas = tareas.length;
    const completadas = tareas.filter(t => t.completada).length;
    const pendientes = totalTareas - completadas;
    const porcentajeCompletadas = totalTareas > 0 ? (completadas / totalTareas) * 100 : 0;
    
    res.json({
        total: totalTareas,
        completadas,
        pendientes,
        porcentajeCompletadas: parseFloat(porcentajeCompletadas.toFixed(2))
    });
});

// PUT - Actualizar tarea por ID
app.put('/tareas/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { nombre, completada } = req.body;
    
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID debe ser un número' });
    }
    
    const tareaIndex = tareas.findIndex(t => t.id === id);
    
    if (tareaIndex === -1) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
    }
    
    const validacion = validarTarea(nombre, completada);
    if (!validacion.valido) {
        return res.status(400).json({ error: validacion.error });
    }
    
    if (nombre) {
        const nombreExistente = tareas.find(t => 
            t.id !== id && t.nombre.toLowerCase() === nombre.toLowerCase()
        );
        if (nombreExistente) {
            return res.status(409).json({ error: 'Ya existe otra tarea con ese nombre' });
        }
    }
    
    tareas[tareaIndex] = {
        ...tareas[tareaIndex],
        nombre: nombre || tareas[tareaIndex].nombre,
        completada: completada !== undefined ? completada : tareas[tareaIndex].completada,
        fechaActualizacion: new Date().toISOString()
    };
    
    res.json({
        mensaje: 'Tarea actualizada exitosamente',
        tarea: tareas[tareaIndex]
    });
});

// PATCH - Marcar tarea como completada/incompleta
app.patch('/tareas/:id/completar', (req, res) => {
    const id = parseInt(req.params.id);
    const { completada = true } = req.body;
    
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID debe ser un número' });
    }
    
    const tareaIndex = tareas.findIndex(t => t.id === id);
    
    if (tareaIndex === -1) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
    }
    
    if (typeof completada !== 'boolean') {
        return res.status(400).json({ error: 'completada debe ser un valor booleano' });
    }
    
    tareas[tareaIndex] = {
        ...tareas[tareaIndex],
        completada,
        fechaActualizacion: new Date().toISOString()
    };
    
    const estado = completada ? 'completada' : 'pendiente';
    
    res.json({
        mensaje: `Tarea marcada como ${estado}`,
        tarea: tareas[tareaIndex]
    });
});

// DELETE - Eliminar tarea por ID
app.delete('/tareas/:id', (req, res) => {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID debe ser un número' });
    }
    
    const tareaIndex = tareas.findIndex(t => t.id === id);
    
    if (tareaIndex === -1) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
    }
    
    const tareaEliminada = tareas.splice(tareaIndex, 1)[0];
    
    res.json({
        mensaje: 'Tarea eliminada exitosamente',
        tarea: tareaEliminada
    });
});

// DELETE - Eliminar todas las tareas
app.delete('/tareas', (req, res) => {
    const { completada } = req.query;
    let tareasEliminadas;
    
    if (completada !== undefined) {
        const esCompletada = completada.toLowerCase() === 'true';
        tareasEliminadas = tareas.filter(t => t.completada === esCompletada);
        tareas = tareas.filter(t => t.completada !== esCompletada);
    } else {
        tareasEliminadas = [...tareas];
        tareas = [];
    }
    
    res.json({
        mensaje: 'Tareas eliminadas exitosamente',
        eliminadas: tareasEliminadas.length,
        tareas: tareasEliminadas
    });
});

app.listen(PORT, () => {
    console.log(`Servidor de tareas ejecutándose en http://localhost:${PORT}`);
});