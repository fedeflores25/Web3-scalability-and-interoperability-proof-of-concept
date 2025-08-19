// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Contrato1 {
    string private mensaje;

    constructor() {
        mensaje = "Hola mundo!";
    }

    function getMensaje() public view returns (string memory) {
        return mensaje;
    }

    function setMensaje(string memory nuevoMensaje) public {
        mensaje = nuevoMensaje;
    }
}