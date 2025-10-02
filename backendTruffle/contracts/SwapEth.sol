// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract SwapEth {
    using SafeERC20 for IERC20;

    address public relayer; 
    address public swapPolygonContract; // dirección del contrato Polygon

    constructor(address _relayer, address _swapPolygonContract) {
        require(_relayer != address(0), "Relayer invalido");
       
       
        relayer = _relayer;
        swapPolygonContract = _swapPolygonContract;
    }

    modifier onlyRelayer() {
        require(msg.sender == relayer, "No autorizado");
        _;
    }

    struct Swap {
        address usuarioEth;
        address usuarioPolygon;
        uint256 cantidadEth;
        bool usuarioEthDeposito;
        bool usuarioPolygonDeposito;
        bool completado;
    }

    struct Oferta {
    address creador;
    uint256 cantidadEth;
    uint256 cantidadMaticDeseada;
    address aceptante;
    bool activa;
    bool completada;
}

    Swap[] public swaps;
    Oferta[] public ofertas;

    event SwapCreado(uint256 swapId, address usuarioEth, address usuarioPolygon, uint256 cantidadEth);
    event DepositoEth(uint256 indexed id, address usuarioEth, uint256 cantidadEth);
    event DepositoPolygon(uint256 indexed id, address usuarioPolygon, uint256 cantidadPolygon);
    event SwapCompletado(uint256 indexed id, address destinatario, uint256 cantidad);

    event OfertaCreada(uint256 id, address creador, uint256 cantidadEth, uint256 cantidadMaticDeseada);
    event OfertaCompletada(uint256 id, address creador, address aceptante, uint256 cantidadEth, uint256 cantidadMaticDeseada);


    function setSwapPolygonContract(address _polygon) external onlyRelayer {
        require(_polygon != address(0), "Direccion invalida");
        swapPolygonContract = _polygon;
    }

    function crearSwap(address _usuarioPolygon, uint256 _cantidadEth) external payable {
    require(_usuarioPolygon != address(0), "Direccion invalida");
    require(msg.value == _cantidadEth, "Cantidad incorrecta");

    swaps.push(Swap({
        usuarioEth: msg.sender,
        usuarioPolygon: _usuarioPolygon,
        cantidadEth: _cantidadEth,
        usuarioEthDeposito: true,
        usuarioPolygonDeposito: false,
        completado: false
    }));

    uint256 swapId = swaps.length - 1;
    emit SwapCreado(swapId, msg.sender, _usuarioPolygon, _cantidadEth);

    // Notificar a SwapPolygon, pasando el usuario ETH y la cantidad de MATIC
    SwapPolygon2(swapPolygonContract).crearSwapDesdeEth(msg.sender, _usuarioPolygon, _cantidadEth);
}

    function marcarDepositoPolygon(uint256 _id) external {
        require(msg.sender == swapPolygonContract, "Solo Polygon puede marcar");
        Swap storage s = swaps[_id];
        s.usuarioPolygonDeposito = true;
        emit DepositoPolygon(_id, s.usuarioPolygon, 0); // cantidad se maneja en Polygon
    }

    function completarSwap(uint256 _id, address _destinoEth) external onlyRelayer {
        Swap storage s = swaps[_id];
        require(s.usuarioEthDeposito && s.usuarioPolygonDeposito, "Depositos incompletos");
        require(!s.completado, "Ya completado");

        s.completado = true;
        payable(_destinoEth).transfer(s.cantidadEth);
        emit SwapCompletado(_id, _destinoEth, s.cantidadEth);
    }

    function getTotalSwaps() external view returns (uint256) {
        return swaps.length;
    }

    function crearOferta(uint256 cantidadMaticDeseada) external payable {
    require(msg.value > 0, "Debes enviar ETH");

    ofertas.push(Oferta({
        creador: msg.sender,
        cantidadEth: msg.value,
        cantidadMaticDeseada: cantidadMaticDeseada,
        aceptante: address(0),
        activa: true,
        completada: false
    }));

    uint256 id = ofertas.length - 1;
    emit OfertaCreada(id, msg.sender, msg.value, cantidadMaticDeseada);

    // Notificar a Polygon
    SwapPolygon2(swapPolygonContract).registrarOfertaDesdeEth(
        id, msg.sender, msg.value, cantidadMaticDeseada
    );
}

function marcarOfertaAceptada(uint256 id, address aceptante) external {
    require(msg.sender == swapPolygonContract, "Solo Polygon");
    Oferta storage o = ofertas[id];
    require(o.activa && !o.completada, "Oferta no disponible");

    o.aceptante = aceptante;
}

function completarOferta(uint256 id) external onlyRelayer {
    Oferta storage o = ofertas[id];
    require(o.aceptante != address(0), "No aceptada");
    require(!o.completada, "Ya completada");

    o.completada = true;
    o.activa = false;

    payable(o.aceptante).transfer(o.cantidadEth);

    emit OfertaCompletada(id, o.creador, o.aceptante, o.cantidadEth, o.cantidadMaticDeseada);
}




}

interface SwapPolygon2 {
    function crearSwapDesdeEth(
        address _usuarioEth,
        address _usuarioPolygon,
        uint256 _cantidadMatic
    ) external;

    function registrarOfertaDesdeEth(
        uint256 id,
        address creador,
        uint256 cantidadEth,
        uint256 cantidadMaticDeseada
    ) external;
}

