const Contrato1 = artifacts.require("Contrato1");

contract("Contrato1", accounts => {
    it("debería mostrar el mensaje inicial", async () => {
        const instancia = await Contrato1.deployed();
        const mensaje = await instancia.getMensaje();
        console.log("MENSAJE INICIAL:", mensaje); // Imprime el mensaje inicial en la consola
        assert.equal(mensaje, "Hola mundo!", "El mensaje inicial no es correcto");
    });

    it("debería actualizar el mensaje", async () => {
        const instancia = await Contrato1.deployed();
        await instancia.setMensaje("Hola flaco");
        const mensajeActualizado = await instancia.getMensaje();
        console.log("MENSAJE ACTUALIZADO:", mensajeActualizado); // Imprime el mensaje actualizado en la consola
        assert.equal(mensajeActualizado, "Hola flaco", "El mensaje no se actualizó correctamente");
    });
});