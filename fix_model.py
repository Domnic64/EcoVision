import json
import copy

with open('tfjs_model/model.json', 'r', encoding='utf-8') as f:
    model_data = json.load(f)

def fix_layer(layer):
    """Recursively fix Keras 3 incompatibilities for TF.js."""
    config = layer.get('config', {})
    
    # Fix 1: InputLayer - rename batch_shape -> batchInputShape
    if layer.get('class_name') == 'InputLayer':
        if 'batch_shape' in config:
            config['batchInputShape'] = config.pop('batch_shape')
        # Remove unsupported keys
        config.pop('sparse', None)
        config.pop('ragged', None)
    
    # Fix 2: dtype objects - Keras 3 uses {"module":..., "class_name":"DTypePolicy",...}
    # TF.js expects simple string like "float32"
    if 'dtype' in config and isinstance(config['dtype'], dict):
        dtype_obj = config['dtype']
        if dtype_obj.get('class_name') == 'DTypePolicy':
            config['dtype'] = dtype_obj.get('config', {}).get('name', 'float32')
    
    # Fix 3: inbound_nodes - Keras 3 uses {args: [...], kwargs: {...}}
    # TF.js expects [[layer_name, node_index, tensor_index, {}], ...]  or the new format
    if 'inbound_nodes' in layer:
        new_nodes = []
        for node in layer['inbound_nodes']:
            if isinstance(node, dict) and 'args' in node:
                # Convert Keras 3 format to TF.js format
                args = node.get('args', [])
                if len(args) == 1 and isinstance(args[0], dict):
                    # Single input tensor
                    tensor_ref = args[0]
                    if tensor_ref.get('class_name') == '__keras_tensor__':
                        kh = tensor_ref['config']['keras_history']
                        new_nodes.append([[kh[0], kh[1], kh[2], {}]])
                    else:
                        new_nodes.append(node)  # keep as-is
                elif len(args) == 1 and isinstance(args[0], list):
                    # Multiple inputs (like Add layer)
                    tensors = []
                    for t in args[0]:
                        if isinstance(t, dict) and t.get('class_name') == '__keras_tensor__':
                            kh = t['config']['keras_history']
                            tensors.append([kh[0], kh[1], kh[2], {}])
                    new_nodes.append([tensors])
                else:
                    new_nodes.append(node)
            else:
                new_nodes.append(node)
        layer['inbound_nodes'] = new_nodes
    
    # Fix 4: initializers - Keras 3 uses module/class_name/registered_name, TF.js wants className
    for key in ['kernel_initializer', 'bias_initializer', 'beta_initializer', 
                 'gamma_initializer', 'moving_mean_initializer', 'moving_variance_initializer',
                 'depthwise_initializer']:
        if key in config and isinstance(config[key], dict):
            init = config[key]
            if 'class_name' in init and 'className' not in init:
                init['className'] = init['class_name']
            config[key].pop('module', None)
            config[key].pop('registered_name', None)
    
    # Recurse into sub-layers if this is a Functional model
    if 'layers' in config:
        for sub_layer in config['layers']:
            fix_layer(sub_layer)
    
    return layer

# Fix the top-level model topology
topology = model_data.get('modelTopology', {})
model_config = topology.get('model_config', {})
config = model_config.get('config', {})

# Fix input_layers and output_layers (convert from list to proper format)
def fix_io_layers(io_list):
    fixed = []
    for item in io_list:
        if isinstance(item, list) and len(item) == 2 and isinstance(item[1], int):
            # Already [name, index] format - add tensor index
            fixed.append([item[0], item[1], 0])
        else:
            fixed.append(item)
    return fixed

if 'input_layers' in config:
    config['input_layers'] = fix_io_layers(config['input_layers'])
if 'output_layers' in config:
    config['output_layers'] = fix_io_layers(config['output_layers'])

# Fix all layers recursively
for layer in config.get('layers', []):
    fix_layer(layer)
    # For sub-Functional models, also fix their input/output layers
    sub_config = layer.get('config', {})
    if 'input_layers' in sub_config:
        sub_config['input_layers'] = fix_io_layers(sub_config['input_layers'])
    if 'output_layers' in sub_config:
        sub_config['output_layers'] = fix_io_layers(sub_config['output_layers'])
    for sub_layer in sub_config.get('layers', []):
        fix_layer(sub_layer)

# Also fix model-level keys
model_config.pop('module', None)
model_config.pop('registered_name', None)
model_config['class_name'] = model_config.get('class_name', 'Functional')

with open('tfjs_model/model.json', 'w', encoding='utf-8') as f:
    json.dump(model_data, f, separators=(',', ':'))

print('Comprehensive model.json fix complete!')
