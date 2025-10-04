// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract SwapPolygon {
    using SafeERC20 for IERC20;

    IERC20 public tokenMatic;
    address public relayer;
    address public swapEthContract; // contrato ETH

    struct Swap {
        address usuarioPolygon;
        address usuarioEth;
        uint256 cantidadMatic;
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
    
    
    event SwapCreado(uint256 indexed id, address usuarioPolygon, address usuarioEth, uint256 cantidadMatic);
    event DepositoMatic(uint256 indexed id, address usuarioPolygon, uint256 cantidadMatic);
    event SwapCompletado(uint256 indexed id);

    event OfertaRegistrada(uint256 indexed id, address creador, uint256 cantidadEth, uint256 cantidadMaticDeseada);
    event OfertaAceptada(uint256 indexed id, address aceptante);
    event OfertaCompletada(uint256 indexed id, address creador, address aceptante, uint256 cantidadEth, uint256 cantidadMaticDeseada);

    

    event DebugBalance(
    address contractAddress,
    uint256 contractBalance,
    address destino,
    uint256 destinoBalance,
    uint256 cantidad
);
    

    constructor(address _tokenMatic, address _relayer, address _swapEthContract) {
        require(_tokenMatic != address(0), "Token invalido");
        require(_relayer != address(0), "Relayer invalido");
        require(_swapEthContract != address(0), "ETH contract invalido");

        tokenMatic = IERC20(_tokenMatic);
        relayer = _relayer;
        swapEthContract = _swapEthContract;
    }

    modifier onlyRelayer() {
        require(msg.sender == relayer, "No autorizado");
        _;
    }

    function crearSwapDesdeEth(
    address _usuarioEth,
    address _usuarioPolygon,
    uint256 _cantidadMatic
) external {
    require(msg.sender == swapEthContract, "Solo ETH puede crear");
    swaps.push(Swap({
        usuarioPolygon: _usuarioPolygon,
        usuarioEth: _usuarioEth,
        cantidadMatic: _cantidadMatic,
        usuarioPolygonDeposito: false,
        completado: false
    }));
    emit SwapCreado(swaps.length - 1, _usuarioPolygon, _usuarioEth, _cantidadMatic);
}
    function depositarMatic(uint256 _id) external {
        Swap storage s = swaps[_id];
        require(!s.usuarioPolygonDeposito, "Ya depositado");

        tokenMatic.safeTransferFrom(msg.sender, address(this), s.cantidadMatic);
        s.usuarioPolygonDeposito = true;
        emit DepositoMatic(_id, msg.sender, s.cantidadMatic);

        // Notificar al contrato ETH que el depósito está hecho
        SwapEth2(swapEthContract).marcarDepositoPolygon(_id);
    }

    function completarSwap(uint256 _id, address _destinoPolygon) external onlyRelayer {
    Swap storage s = swaps[_id];
    require(s.usuarioPolygonDeposito, "MATIC no depositado");
    require(!s.completado, "Ya completado");

    uint256 contractBalBefore = tokenMatic.balanceOf(address(this));
    uint256 destinoBalBefore = tokenMatic.balanceOf(_destinoPolygon);

    emit DebugBalance(address(this), contractBalBefore, _destinoPolygon, destinoBalBefore, s.cantidadMatic);

    s.completado = true;
    tokenMatic.safeTransfer(_destinoPolygon, s.cantidadMatic);

    uint256 contractBalAfter = tokenMatic.balanceOf(address(this));
    uint256 destinoBalAfter = tokenMatic.balanceOf(_destinoPolygon);
    emit DebugBalance(address(this), contractBalAfter, _destinoPolygon, destinoBalAfter, s.cantidadMatic);
}

    function getTotalSwaps() external view returns (uint256) {
        return swaps.length;
    }

    

    function registrarOfertaDesdeEth(
    uint256 id,
    address creador,
    uint256 cantidadEth,
    uint256 cantidadMaticDeseada
) external {
    require(msg.sender == swapEthContract, "Solo ETH puede registrar");

    ofertas.push(Oferta({
    creador: creador,
    cantidadEth: cantidadEth,
    cantidadMaticDeseada: cantidadMaticDeseada,
    aceptante: address(0),
    activa: true,
    completada: false
}));



    emit OfertaRegistrada(id, creador, cantidadEth, cantidadMaticDeseada);
}


function aceptarOferta(uint256 id) external {
    Oferta storage o = ofertas[id];
    require(o.activa && !o.completada, "Oferta no disponible");

    tokenMatic.safeTransferFrom(msg.sender, address(this), o.cantidadMaticDeseada);
    o.aceptante = msg.sender;

    // Avisar a ETH
    SwapEth2(swapEthContract).marcarOfertaAceptada(id, msg.sender);

    emit OfertaAceptada(id, msg.sender);
}


function completarOferta(uint256 id) external onlyRelayer {
    Oferta storage o = ofertas[id];
    require(o.aceptante != address(0), "No aceptada");
    require(!o.completada, "Ya completada");

    o.completada = true;
    o.activa = false;

    tokenMatic.safeTransfer(o.creador, o.cantidadMaticDeseada);

    emit OfertaCompletada(id, o.creador, o.aceptante, o.cantidadEth, o.cantidadMaticDeseada);
}

function listarOfertasDisponibles() external view returns (Oferta[] memory) {
    uint256 total = ofertas.length;
    uint256 count = 0;

    // Contamos cuántas ofertas están activas y no completadas
    for (uint256 i = 0; i < total; i++) {
        if (ofertas[i].activa && !ofertas[i].completada) {
            count++;
        }
    }

    // Creamos el array de salida con el tamaño correcto
    Oferta[] memory resultado = new Oferta[](count);
    uint256 index = 0;

    for (uint256 i = 0; i < total; i++) {
        if (ofertas[i].activa && !ofertas[i].completada) {
            resultado[index] = ofertas[i];
            index++;
        }
    }

    return resultado;
}

}

interface SwapEth2 {
    function marcarDepositoPolygon(uint256 _id) external;

    function marcarOfertaAceptada(uint256 id, address aceptante) external;
}