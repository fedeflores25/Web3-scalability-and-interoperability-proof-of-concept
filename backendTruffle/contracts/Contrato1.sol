// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Contrato1 {

    struct Swap {
        address usuario1;
        address usuario2;
        uint256 cantidad1;
        uint256 cantidad2;
        bool usuario1Deposito;
        bool usuario2Deposito;
        bool completado;
    }

    Swap[] public swaps;

    // 🔹 Crear swap
    function crearSwap(address _usuario2, uint256 _cantidad1, uint256 _cantidad2) external {
        require(_usuario2 != address(0), "Direccion usuario2 invalida");
        require(_usuario2 != msg.sender, "No podes hacer swap contigo mismo");
        require(_cantidad1 > 0 && _cantidad2 > 0, "Cantidades deben ser mayores a 0");

        swaps.push(Swap({
            usuario1: msg.sender,
            usuario2: _usuario2,
            cantidad1: _cantidad1,
            cantidad2: _cantidad2,
            usuario1Deposito: false,
            usuario2Deposito: false,
            completado: false
        }));
    }

    // 🔹 Depositar ETH en el swap
    function depositarSwap(uint256 _id) external payable {
    require(_id < swaps.length, "Swap no existe");
    Swap storage s = swaps[_id];
    require(!s.completado, "Swap ya completado");

    // Depositar ETH
    if (msg.sender == s.usuario1) {
        require(!s.usuario1Deposito, "Usuario1 ya deposito");
        require(msg.value == s.cantidad1, "Cantidad incorrecta para usuario1");
        s.usuario1Deposito = true;
    } else if (msg.sender == s.usuario2) {
        require(!s.usuario2Deposito, "Usuario2 ya deposito");
        require(msg.value == s.cantidad2, "Cantidad incorrecta para usuario2");
        s.usuario2Deposito = true;
    } else {
        revert("No estas en este swap");
    }

    // Si ambos depositaron, transferir ETH cruzado
    if (s.usuario1Deposito && s.usuario2Deposito) {
        s.completado = true;

        uint256 balanceContrato = address(this).balance;
        require(balanceContrato >= s.cantidad1 + s.cantidad2, "Saldo insuficiente en el contrato");

        // Transferir a usuario1
        (bool sent1, ) = s.usuario1.call{value: s.cantidad2}("");
        require(sent1, "Fallo transferencia a usuario1");

        // Transferir a usuario2
        (bool sent2, ) = s.usuario2.call{value: s.cantidad1}("");
        require(sent2, "Fallo transferencia a usuario2");
    }
}

    // 🔹 Retirar ETH si aún no se completó
    function retirarSwap(uint256 _id) external {
        require(_id < swaps.length, "Swap no existe");
        Swap storage s = swaps[_id];
        require(!s.completado, "Swap ya completado");

        if (msg.sender == s.usuario1 && s.usuario1Deposito) {
            s.usuario1Deposito = false;
            payable(s.usuario1).transfer(s.cantidad1);
        } else if (msg.sender == s.usuario2 && s.usuario2Deposito) {
            s.usuario2Deposito = false;
            payable(s.usuario2).transfer(s.cantidad2);
        } else {
            revert("No hay deposito tuyo para retirar");
        }
    }

    // 🔹 Total de swaps
    function getTotalSwaps() external view returns (uint256) {
        return swaps.length;
    }

    // 🔹 Ver swap por ID
    function verSwap(uint256 _id) external view returns (
        address usuario1,
        address usuario2,
        uint256 cantidad1,
        uint256 cantidad2,
        bool usuario1Deposito,
        bool usuario2Deposito,
        bool completado
    ) {
        require(_id < swaps.length, "Swap no existe");
        Swap storage s = swaps[_id];
        return (
            s.usuario1,
            s.usuario2,
            s.cantidad1,
            s.cantidad2,
            s.usuario1Deposito,
            s.usuario2Deposito,
            s.completado
        );
    }

    // 🔹 Obtener todos los swaps donde participa una cuenta
    function getSwapsByUsuario(address _usuario) external view returns (
        uint256[] memory ids,
        address[] memory usuarios1,
        address[] memory usuarios2,
        uint256[] memory cantidades1,
        uint256[] memory cantidades2,
        bool[] memory usuario1Deposito,
        bool[] memory usuario2Deposito,
        bool[] memory completado
    ) {
        uint count = 0;
        for (uint i = 0; i < swaps.length; i++) {
        if (swaps[i].usuario1 == _usuario || swaps[i].usuario2 == _usuario) {
                count++;
        }
    }

    ids = new uint256[](count);
    usuarios1 = new address[](count);
    usuarios2 = new address[](count);
    cantidades1 = new uint256[](count);
    cantidades2 = new uint256[](count);
    usuario1Deposito = new bool[](count);
    usuario2Deposito = new bool[](count);
    completado = new bool[](count);

    uint index = 0;
    for (uint i = 0; i < swaps.length; i++) {
        if (swaps[i].usuario1 == _usuario || swaps[i].usuario2 == _usuario) {
            ids[index] = i;
            usuarios1[index] = swaps[i].usuario1;
            usuarios2[index] = swaps[i].usuario2;
            cantidades1[index] = swaps[i].cantidad1;
            cantidades2[index] = swaps[i].cantidad2;
            usuario1Deposito[index] = swaps[i].usuario1Deposito;
            usuario2Deposito[index] = swaps[i].usuario2Deposito;
            completado[index] = swaps[i].completado;
            index++;
        }
    }
}
}
