-- Roblox AI Game Studio Office · Studio bridge plugin
-- Save this Script as a Local Plugin from Roblox Studio's Plugins tab.
-- It connects only to 127.0.0.1:4173. Nothing is applied until the app sends a user-approved batch.

local HttpService = game:GetService("HttpService")
local ChangeHistoryService = game:GetService("ChangeHistoryService")
local toolbar = plugin:CreateToolbar("Game Studio Office")
local openButton = toolbar:CreateButton("Game Studio Office", "Connect your local AI Game Studio Office", "")
openButton.ClickableWhenViewportHidden = true
local widgetInfo = DockWidgetPluginGuiInfo.new(Enum.InitialDockState.Right, false, false, 360, 420, 280, 320)
local widget = plugin:CreateDockWidgetPluginGuiAsync("RobloxAIGameStudioOfficeBridge", widgetInfo)
widget.Title = "Game Studio Office Bridge"

local BASE = "http://127.0.0.1:4173"
local session = nil
local busy = false
local lastContextSync = 0
local statusLabel
local placeLabel
local codeBox

local function make(class, props, parent)
    local o = Instance.new(class)
    for k, v in pairs(props) do o[k] = v end
    o.Parent = parent
    return o
end

local root = make("Frame", {Size=UDim2.fromScale(1,1), BackgroundColor3=Color3.fromRGB(242,246,240), BorderSizePixel=0}, widget)
local pad = make("UIPadding", {PaddingTop=UDim.new(0,14),PaddingBottom=UDim.new(0,14),PaddingLeft=UDim.new(0,14),PaddingRight=UDim.new(0,14)}, root)
local title = make("TextLabel", {Size=UDim2.new(1,0,0,28),BackgroundTransparency=1,Text="🐾 Roblox AI Game Studio",TextColor3=Color3.fromRGB(42,58,47),TextSize=17,Font=Enum.Font.GothamBold,TextXAlignment=Enum.TextXAlignment.Left}, root)
local subtitle = make("TextLabel", {Position=UDim2.fromOffset(0,31),Size=UDim2.new(1,0,0,38),BackgroundTransparency=1,Text="Connect this Studio place to your local office. Only approved changes are applied.",TextColor3=Color3.fromRGB(105,119,108),TextSize=11,Font=Enum.Font.Gotham,TextWrapped=true,TextXAlignment=Enum.TextXAlignment.Left}, root)
placeLabel = make("TextLabel", {Position=UDim2.fromOffset(0,72),Size=UDim2.new(1,0,0,24),BackgroundTransparency=1,Text="Current place: "..game.Name,TextColor3=Color3.fromRGB(67,90,73),TextSize=11,Font=Enum.Font.Gotham,TextXAlignment=Enum.TextXAlignment.Left}, root)
codeBox = make("TextBox", {Position=UDim2.fromOffset(0,102),Size=UDim2.new(1,0,34),BackgroundColor3=Color3.new(1,1,1),Text="",PlaceholderText="6-digit code from the local app",TextColor3=Color3.fromRGB(42,58,47),PlaceholderColor3=Color3.fromRGB(145,156,146),TextSize=12,Font=Enum.Font.Gotham,ClearTextOnFocus=false}, root)
local connectButton = make("TextButton", {Position=UDim2.fromOffset(0,146),Size=UDim2.new(1,0,34),BackgroundColor3=Color3.fromRGB(91,166,113),Text="Connect to local app",TextColor3=Color3.new(1,1,1),TextSize=12,Font=Enum.Font.GothamBold,AutoButtonColor=true}, root)
statusLabel = make("TextLabel", {Position=UDim2.fromOffset(0,190),Size=UDim2.new(1,0,62),BackgroundColor3=Color3.fromRGB(231,239,229),Text="Not connected. Start the Windows app, copy its temporary code, then connect.",TextColor3=Color3.fromRGB(67,90,73),TextSize=11,Font=Enum.Font.Gotham,TextWrapped=true}, root)
local note = make("TextLabel", {Position=UDim2.new(0,0,1,-48),Size=UDim2.new(1,0,48),BackgroundTransparency=1,Text="The plugin never publishes or saves your game. Studio changes are undoable; inspect the place before saving.",TextColor3=Color3.fromRGB(124,136,125),TextSize=10,Font=Enum.Font.Gotham,TextWrapped=true,TextYAlignment=Enum.TextYAlignment.Bottom}, root)

local function request(method, route, payload, currentSession)
    local headers = { ["Content-Type"] = "application/json" }
    if currentSession then headers["X-Office-Session"] = currentSession end
    local options = {Url=BASE..route,Method=method,Headers=headers}
    if payload then options.Body = HttpService:JSONEncode(payload) end
    local response = HttpService:RequestAsync(options)
    if not response.Success and response.StatusCode ~= 204 then error(response.Body or ("HTTP "..response.StatusCode)) end
    if response.StatusCode == 204 or response.Body == "" then return nil end
    return HttpService:JSONDecode(response.Body)
end

local function collectScripts()
    local roots = {
        {instance=game:GetService("ServerScriptService"),path="ServerScriptService"},
        {instance=game:GetService("ReplicatedStorage"),path="ReplicatedStorage"},
        {instance=game:GetService("StarterGui"),path="StarterGui"},
        {instance=game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts"),path="StarterPlayer/StarterPlayerScripts"},
    }
    local scripts, total = {}, 0
    for _, rootInfo in ipairs(roots) do
        for _, obj in ipairs(rootInfo.instance:GetChildren()) do
            if obj:IsA("Script") or obj:IsA("LocalScript") or obj:IsA("ModuleScript") then
                local ok, source = pcall(function() return obj.Source end)
            if ok and #scripts < 100 then
                    source = string.sub(source, 1, 30000)
                    if total + #source > 600000 then continue end
                    total += #source
                    table.insert(scripts,{name=obj.Name,className=obj.ClassName,parent=rootInfo.path,source=source})
                end
            end
        end
    end
    return scripts
end

local function parentFor(path)
    if path == "ServerScriptService" then return game:GetService("ServerScriptService") end
    if path == "ReplicatedStorage" then return game:GetService("ReplicatedStorage") end
    if path == "StarterGui" then return game:GetService("StarterGui") end
    if path == "Workspace" then return workspace end
    if path == "StarterPlayer/StarterPlayerScripts" then return game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts") end
    error("Unsupported object parent: "..tostring(path))
end

local function validateBatch(batch)
    local expected = batch.expectedStudio or {}
    if expected.placeId and expected.placeId ~= game.PlaceId then error("The active Studio place changed after approval. Reconnect the intended place and approve a new batch.") end
    if expected.gameId and expected.gameId ~= game.GameId then error("The active Roblox experience changed after approval. Reconnect the intended place and approve a new batch.") end
    if expected.placeName and expected.placeName ~= game.Name then error("The active Studio place name changed after approval. Reconnect and approve a new batch.") end
    if batch.projectMode == "new" and game.PlaceId ~= 0 then error("The app selected New Place, but this Studio place already has a PlaceId. Select Existing project or open a new place.") end
    if type(batch.changes) ~= "table" or #batch.changes < 1 or #batch.changes > 100 then error("Invalid change list.") end
    local seen = {}
    for _, c in ipairs(batch.changes) do
        if seen[tostring(c.parent).."/"..tostring(c.name)] then error("Duplicate change for "..tostring(c.parent).."/"..tostring(c.name)) end
        local parent = parentFor(c.parent or "ReplicatedStorage")
        local existing = parent:FindFirstChild(c.name)
        if c.kind == "Script" and c.action == "replace" then
            if c.replaces ~= c.name then error("A replacement must use the exact approved script name.") end
            if not existing or (not existing:IsA("Script") and not existing:IsA("LocalScript") and not existing:IsA("ModuleScript")) then error("The script to replace was not found at "..tostring(c.parent).."/"..tostring(c.replaces)) end
            if existing.ClassName ~= c.className then error("The proposed replacement class does not match the existing script: "..c.name) end
        elseif existing or seen[tostring(parent).."/"..c.name] then
            error("An object named '"..c.name.."' already exists. Rename the proposed item or choose Replace after reviewing its source.")
        end
        seen[tostring(c.parent).."/"..tostring(c.name)] = true
        if c.kind == "Script" and (type(c.source) ~= "string" or #c.source == 0 or #c.source > 180000) then error("Invalid script source for "..c.name) end
    end
end

local function applyBatch(batch)
    validateBatch(batch)
    local created, replaced = {}, {}
    ChangeHistoryService:SetWaypoint("Before Game Studio Office AI batch")
    local ok, err = pcall(function()
        for _, c in ipairs(batch.changes) do
            if c.kind == "Script" then
                if c.action == "replace" then
                    local obj = parentFor(c.parent):FindFirstChild(c.replaces)
                    table.insert(replaced,{object=obj,source=obj.Source})
                    obj.Source = c.source
                else
                    local obj = Instance.new(c.className)
                    obj.Name = c.name
                    obj.Source = c.source
                    obj.Parent = parentFor(c.parent)
                    table.insert(created, obj)
                end
            elseif c.kind == "Part" then
                local p = Instance.new("Part")
                p.Name = c.name
                p.Anchored = true
                p.Size = Vector3.new(c.size[1],c.size[2],c.size[3])
                p.Position = Vector3.new(c.position[1],c.position[2],c.position[3])
                p.Color = Color3.fromHex(c.color or "#6EAE86")
                local material = Enum.Material[tostring(c.material or "SmoothPlastic")]
                if material then p.Material = material end
                p.Parent = workspace
                table.insert(created, p)
            else
                error("Unsupported item kind: "..tostring(c.kind))
            end
        end
    end)
    if not ok then
        for _, obj in ipairs(created) do pcall(function() obj:Destroy() end) end
        for i = #replaced, 1, -1 do local record = replaced[i]; pcall(function() record.object.Source = record.source end) end
        ChangeHistoryService:SetWaypoint("Rolled back failed AI batch")
        error(err)
    end
    ChangeHistoryService:SetWaypoint("Applied Game Studio Office AI batch")
    return #created + #replaced
end

connectButton.MouseButton1Click:Connect(function()
    if busy then return end
    busy = true
    connectButton.Text = "Connecting..."
    local ok, result = pcall(function()
        return request("POST","/api/roblox/pair",{code=codeBox.Text,placeName=game.Name,placeId=game.PlaceId,gameId=game.GameId},nil)
    end)
    if ok and result and result.session then
        session = result.session
        local scripts = collectScripts()
        local context = request("POST","/api/roblox/context",{scripts=scripts},session)
        lastContextSync = os.clock()
        statusLabel.Text = "Connected · synced "..tostring(context.count).." scripts. Waiting for a batch you approve in the office..."
        connectButton.Text = "Connected"
        codeBox.TextEditable = false
    else
        session = nil
        statusLabel.Text = "Connection failed: "..tostring(result)
        connectButton.Text = "Connect to local app"
    end
    busy = false
end)

openButton.Click:Connect(function() widget.Enabled = not widget.Enabled end)

task.spawn(function()
    while true do
        task.wait(session and 2 or 4)
        if session and not busy then
            busy = true
            local ok, err = pcall(function()
                request("POST","/api/roblox/heartbeat",{placeName=game.Name,placeId=game.PlaceId,gameId=game.GameId},session)
                if os.clock()-lastContextSync > 30 then
                    local context = request("POST","/api/roblox/context",{scripts=collectScripts()},session)
                    lastContextSync = os.clock()
                    statusLabel.Text = "Connected · synced "..tostring(context.count).." scripts. Waiting for an approved batch..."
                end
                local batch = request("GET","/api/roblox/pending",nil,session)
                if batch then
                    statusLabel.Text = "Approved batch received. Applying "..#batch.changes.." changes..."
                    local applied, result = pcall(applyBatch,batch)
                    request("POST","/api/roblox/result",{batchId=batch.batchId,ok=applied,message=applied and (tostring(result).." objects applied. Review in Studio; the place was not saved or published.") or tostring(result)},session)
                    statusLabel.Text = applied and (tostring(result).." changes applied. Review the place before saving.") or ("Batch failed and was rolled back: "..tostring(result))
                end
            end)
            if not ok then
                statusLabel.Text = "Bridge error: "..tostring(err)
                session = nil
                connectButton.Text = "Reconnect"
                codeBox.TextEditable = true
            end
            busy = false
        end
    end
end)

