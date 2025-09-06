import express from 'express';

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Arreglo para almacenar los rectangulos
let rectangulos = [];

// Funcion para determinar si es cuadrado
const esCuadrado = (ancho, alto) => ancho === alto;

// POST - Crear nuevo rectángulo
app.post('/api/rectangulos', (req, res) => {
    const { ancho, alto } = req.body;
    
    // Validaciones
    if (ancho === undefined || alto === undefined) {
        return res.status(400).json({ error: 'Faltan parámetros: ancho y alto son requeridos' });
    }
    
    if (typeof ancho !== 'number' || typeof alto !== 'number') {
        return res.status(400).json({ error: 'ancho y alto deben ser números' });
    }
    
    if (ancho <= 0 || alto <= 0) {
        return res.status(400).json({ error: 'ancho y alto deben ser mayores a 0' });
    }
    
    // Calculos
    const perimetro = 2 * (ancho + alto);
    const superficie = ancho * alto;
    
    // Guardar en el arreglo
    const rectangulo = {
        id: rectangulos.length + 1,
        ancho,
        alto,
        perimetro,
        superficie,
    };
    
    rectangulos.push(rectangulo);
    
    res.status(201).json({
        mensaje: 'Rectangulo creado exitosamente',
        rectangulo
    });
});

// GET - Obtener todos los rectangulos
app.get('/api/rectangulos', (req, res) => {
    const rectangulosConTipo = rectangulos.map(rect => ({
        ...rect,
        tipo: esCuadrado(rect.ancho, rect.alto) ? 'cuadrado' : 'rectangulo'
    }));
    
    res.json({
        total: rectangulosConTipo.length,
        rectangulos: rectangulosConTipo
    });
});

// GET - Obtener rectangulo por ID
app.get('/api/rectangulos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID debe ser un numero' });
    }
    
    const rectangulo = rectangulos.find(r => r.id === id);
    
    if (!rectangulo) {
        return res.status(404).json({ error: 'Rectangulo no encontrado' });
    }
    
    res.json({
        ...rectangulo,
        tipo: esCuadrado(rectangulo.ancho, rectangulo.alto) ? 'cuadrado' : 'rectangulo'
    });
});

// DELETE - Eliminar todos los rectangulos
app.delete('/api/rectangulos', (req, res) => {
    const cantidadEliminada = rectangulos.length;
    rectangulos = [];
    
    res.json({
        mensaje: 'Todos los rectangulos han sido eliminados',
        eliminados: cantidadEliminada
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`La aplicacion esta funcionando http://localhost:${PORT}`);
  });
